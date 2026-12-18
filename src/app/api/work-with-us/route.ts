import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { Resend } from 'resend'
import { checkRateLimit, escapeHtml, getClientIp, isValidEmail } from '@/lib/security'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_EXTENSIONS = new Set(['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'])
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
])

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request)
    if (!checkRateLimit(`work-with-us:${ip}`, 3, 15 * 60 * 1000)) {
      return NextResponse.json(
        { error: 'Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente.' },
        { status: 429 }
      )
    }

    const formData = await request.formData()

    const honeypot = formData.get('company_website')
    if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
      return NextResponse.json({
        success: true,
        message: 'Currículo recebido com sucesso!',
      })
    }

    const data = {
      name: (formData.get('name') as string | null)?.trim() || '',
      email: (formData.get('email') as string | null)?.trim() || '',
      phone: (formData.get('phone') as string | null)?.trim() || '',
      position: (formData.get('position') as string | null)?.trim() || '',
      experience: (formData.get('experience') as string | null)?.trim() || '',
      education: (formData.get('education') as string | null)?.trim() || '',
      message: (formData.get('message') as string | null)?.trim() || '',
      data_sharing_consent: formData.get('data_sharing_consent') === 'true',
      privacy_policy_consent: formData.get('privacy_policy_consent') === 'true',
      cookie_policy_consent: formData.get('cookie_policy_consent') === 'true',
    }

    const file = formData.get('file') as File | null

    if (!data.name || !data.email || !data.phone || !data.position || !file) {
      return NextResponse.json(
        { error: 'Dados obrigatórios não preenchidos.' },
        { status: 400 }
      )
    }

    if (!isValidEmail(data.email)) {
      return NextResponse.json(
        { error: 'E-mail inválido.' },
        { status: 400 }
      )
    }

    if (
      data.name.length > 120 ||
      data.phone.length > 40 ||
      data.position.length > 120 ||
      data.experience.length > 2000 ||
      data.education.length > 2000 ||
      data.message.length > 2000
    ) {
      return NextResponse.json(
        { error: 'Um ou mais campos excedem o tamanho máximo permitido.' },
        { status: 400 }
      )
    }

    if (!data.data_sharing_consent || !data.privacy_policy_consent || !data.cookie_policy_consent) {
      return NextResponse.json(
        { error: 'Todos os consentimentos são obrigatórios.' },
        { status: 400 }
      )
    }

    const fileExt = (file.name.split('.').pop() || '').toLowerCase()
    if (!ALLOWED_EXTENSIONS.has(fileExt) || (file.type && !ALLOWED_MIME_TYPES.has(file.type))) {
      return NextResponse.json(
        { error: 'Formato de arquivo inválido. Envie PDF, DOC, DOCX, JPG ou PNG.' },
        { status: 400 }
      )
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'O arquivo deve ter até 5MB.' },
        { status: 400 }
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || (!supabaseServiceKey && !supabaseAnonKey)) {
      return NextResponse.json(
        { success: true, message: 'Currículo recebido com sucesso!' },
        { status: 200 }
      )
    }

    const supabase = supabaseServiceKey
      ? createSupabaseAdminClient(supabaseUrl, supabaseServiceKey)
      : await createClient()

    const safeSlugName = data.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 60)
    const fileName = `curriculos/${Date.now()}_${safeSlugName || 'candidato'}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('curriculos')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || undefined,
      })

    if (uploadError) {
      console.error('Erro ao fazer upload do arquivo:', uploadError)
      return NextResponse.json(
        { error: 'Erro ao fazer upload do currículo.' },
        { status: 500 }
      )
    }

    const { data: signedData } = await supabase.storage
      .from('curriculos')
      .createSignedUrl(fileName, 60 * 60 * 24 * 7)

    const {
      data: { publicUrl },
    } = supabase.storage.from('curriculos').getPublicUrl(fileName)

    const resumeDownloadUrl = signedData?.signedUrl || publicUrl

    const { data: insertData, error: insertError } = await supabase
      .from('work_with_us')
      .insert({
        name: data.name,
        email: data.email,
        phone: data.phone,
        position: data.position,
        experience: data.experience || null,
        education: data.education || null,
        message: data.message || null,
        resume_url: fileName,
        data_sharing_consent: data.data_sharing_consent,
        privacy_policy_consent: data.privacy_policy_consent,
        cookie_policy_consent: data.cookie_policy_consent,
        created_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (insertError) {
      console.error('Erro ao salvar no banco:', insertError)
      await supabase.storage.from('curriculos').remove([fileName])

      return NextResponse.json(
        { error: 'Erro ao salvar dados no banco.' },
        { status: 500 }
      )
    }

    const contactEmail = process.env.CONTACT_EMAIL || 'contato@rgomesengenharia.com'

    try {
      if (process.env.RESEND_API_KEY) {
        const resend = new Resend(process.env.RESEND_API_KEY)
        const safeName = escapeHtml(data.name)
        const safeEmail = escapeHtml(data.email)
        const safePhone = escapeHtml(data.phone)
        const safePosition = escapeHtml(data.position)
        const safeExperience = escapeHtml(data.experience).replace(/\n/g, '<br>')
        const safeEducation = escapeHtml(data.education).replace(/\n/g, '<br>')
        const safeMessage = escapeHtml(data.message).replace(/\n/g, '<br>')
        const safeResumeUrl = escapeHtml(resumeDownloadUrl)

        await resend.emails.send({
          from: 'RGOMES Engenharia <contato@rgomesengenharia.com>',
          to: contactEmail,
          replyTo: data.email,
          subject: `Novo currículo: ${data.name} - ${data.position}`.slice(0, 200),
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
              <h2 style="color: #1a365d; border-bottom: 2px solid #3182ce; padding-bottom: 10px;">
                Novo currículo recebido - Trabalhe Conosco
              </h2>

              <div style="background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #2d3748; margin-top: 0;">Informações do candidato</h3>
                <p><strong>Nome:</strong> ${safeName}</p>
                <p><strong>Email:</strong> ${safeEmail}</p>
                <p><strong>Telefone:</strong> ${safePhone}</p>
                <p><strong>Cargo desejado:</strong> ${safePosition}</p>

                ${safeExperience ? `<p><strong>Experiência:</strong> ${safeExperience}</p>` : ''}
                ${safeEducation ? `<p><strong>Formação:</strong> ${safeEducation}</p>` : ''}
                ${safeMessage ? `<p><strong>Mensagem:</strong> ${safeMessage}</p>` : ''}
              </div>

              <div style="background: #e6fffa; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3182ce;">
                <h3 style="color: #2d3748; margin-top: 0;">Currículo</h3>
                <p>Link para download do currículo (válido por 7 dias se o bucket for privado):</p>
                <a href="${safeResumeUrl}"
                   style="display: inline-block; background: #3182ce; color: white; padding: 12px 24px;
                          text-decoration: none; border-radius: 6px; margin-top: 10px;">
                  Baixar currículo
                </a>
              </div>

              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; color: #718096; font-size: 12px;">
                <p><strong>Consentimentos LGPD:</strong></p>
                <ul style="margin: 0; padding-left: 20px;">
                  <li>Compartilhamento de dados: ${data.data_sharing_consent ? 'Aceito' : 'Não aceito'}</li>
                  <li>Política de Privacidade: ${data.privacy_policy_consent ? 'Aceito' : 'Não aceito'}</li>
                  <li>Política de Cookies: ${data.cookie_policy_consent ? 'Aceito' : 'Não aceito'}</li>
                </ul>
                <p style="margin-top: 15px;">
                  Recebido em: ${new Date().toLocaleString('pt-BR')}
                </p>
              </div>
            </div>
          `,
        })
      }
    } catch (emailError) {
      console.error('Erro ao enviar email:', emailError)
    }

    return NextResponse.json({
      success: true,
      message: 'Currículo recebido com sucesso!',
      id: insertData?.id ?? null,
    })
  } catch (error) {
    console.error('Erro no processamento do formulário:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor.' },
      { status: 500 }
    )
  }
}
