import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { checkRateLimit, escapeHtml, getClientIp, isValidEmail } from '@/lib/security'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const resendApiKey = process.env.RESEND_API_KEY
const fromEmail = process.env.RESEND_FROM_EMAIL || 'contato@rgomesengenharia.com'
const toEmail = process.env.CONTACT_EMAIL || 'contato@rgomesengenharia.com'

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request)
    if (!checkRateLimit(`contacts:${ip}`, 5, 10 * 60 * 1000)) {
      return NextResponse.json(
        { error: 'Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente.' },
        { status: 429 }
      )
    }

    const body = await request.json()

    // Honeypot anti-spam
    if (typeof body.company_website === 'string' && body.company_website.trim().length > 0) {
      return NextResponse.json({
        success: true,
        message: 'Mensagem enviada com sucesso! Entraremos em contato em breve.',
      })
    }

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Nome, e-mail e mensagem são obrigatórios.' },
        { status: 400 }
      )
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: 'E-mail inválido.' },
        { status: 400 }
      )
    }

    if (name.length > 120 || phone.length > 40 || subject.length > 200 || message.length > 5000) {
      return NextResponse.json(
        { error: 'Um ou mais campos excedem o tamanho máximo permitido.' },
        { status: 400 }
      )
    }

    let savedToDatabase = false
    let emailSent = false

    const hasSupabase = Boolean(supabaseUrl && supabaseServiceKey)
    const hasResend = Boolean(resendApiKey)

    // 1. Salvar no Supabase (se configurado)
    if (supabaseUrl && supabaseServiceKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseServiceKey)

        const { error: supabaseError } = await supabase.from('contacts').insert({
          name,
          email,
          phone: phone || null,
          subject: subject || null,
          message,
          source: 'website',
          status: 'new',
          created_at: new Date().toISOString(),
        })

        if (supabaseError) {
          console.error('Supabase error:', supabaseError)
        } else {
          savedToDatabase = true
        }
      } catch (dbError) {
        console.error('Database error:', dbError)
      }
    }

    // 2. Enviar email com Resend (se configurado)
    if (resendApiKey) {
      try {
        const safeName = escapeHtml(name)
        const safeEmail = escapeHtml(email)
        const safePhone = escapeHtml(phone || 'Não informado')
        const safeSubject = escapeHtml(subject || 'Não informado')
        const safeMessageHtml = escapeHtml(message).replace(/\n/g, '<br>')

        const adminEmailHtml = `
          <h2>Nova mensagem de contato - RGOMES ENGENHARIA</h2>
          <p><strong>Nome:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Telefone:</strong> ${safePhone}</p>
          <p><strong>Assunto:</strong> ${safeSubject}</p>
          <h3>Mensagem:</h3>
          <p>${safeMessageHtml}</p>
          <hr>
          <p><small>Recebido em: ${new Date().toLocaleString('pt-BR')}</small></p>
        `

        const adminEmailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [toEmail],
            reply_to: email,
            subject: `Novo contato: ${subject || 'Sem assunto'} - ${name}`.slice(0, 200),
            html: adminEmailHtml,
          }),
        })

        if (!adminEmailResponse.ok) {
          const errorData = await adminEmailResponse.text()
          console.error('Erro ao enviar email para empresa:', adminEmailResponse.status, errorData)
        } else {
          emailSent = true

          const userEmailHtml = `
            <h2>Confirmação de recebimento - RGOMES ENGENHARIA</h2>
            <p>Olá ${safeName},</p>
            <p>Recebemos sua mensagem com sucesso! Nossa equipe analisará seu contato e retornará em breve.</p>
            <h3>Resumo da sua mensagem:</h3>
            <p><strong>Assunto:</strong> ${safeSubject}</p>
            <p><strong>Mensagem:</strong></p>
            <p>${safeMessageHtml}</p>
            <hr>
            <p><strong>Nossos canais de atendimento:</strong></p>
            <p>WhatsApp: (92) 98124-2509</p>
            <p>Email: contato@rgomesengenharia.com</p>
            <br>
            <p>Atenciosamente,<br><strong>Equipe RGOMES ENGENHARIA</strong></p>
            <p><small>Este é um email automático. Por favor, não responda diretamente.</small></p>
          `

          const userEmailResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: fromEmail,
              to: [email],
              subject: 'Confirmação de recebimento - RGOMES ENGENHARIA',
              html: userEmailHtml,
            }),
          })

          if (!userEmailResponse.ok) {
            const errorData = await userEmailResponse.text()
            console.error('Erro ao enviar email de confirmação:', userEmailResponse.status, errorData)
          }
        }
      } catch (emailError) {
        console.error('Email sending error:', emailError)
      }
    }

    if ((hasSupabase || hasResend) && !savedToDatabase && !emailSent) {
      return NextResponse.json(
        { error: 'Não foi possível enviar sua mensagem no momento. Por favor, tente novamente ou fale pelo WhatsApp.' },
        { status: 502 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Mensagem enviada com sucesso! Entraremos em contato em breve.',
    })
  } catch (e) {
    console.error('Contact API error:', e)
    return NextResponse.json(
      { error: 'Erro interno. Tente novamente.' },
      { status: 500 }
    )
  }
}
