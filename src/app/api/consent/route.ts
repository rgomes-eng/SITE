import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { checkRateLimit, getClientIp } from '@/lib/security'

interface ConsentData {
  type: string
  accepted: boolean
  timestamp?: string
  userAgent?: string
  formData?: {
    name?: string
    email?: string
    position?: string
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request)
    if (!checkRateLimit(`consent:${ip}`, 20, 10 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: 'Muitas requisições.' },
        { status: 429 }
      )
    }

    const body: ConsentData = await request.json()
    if (
      typeof body.type !== 'string' ||
      body.type.trim().length === 0 ||
      body.type.length > 64 ||
      typeof body.accepted !== 'boolean'
    ) {
      return NextResponse.json(
        { success: false, error: 'Dados de consentimento inválidos.' },
        { status: 400 }
      )
    }

    const consentRecord = {
      type: body.type.trim(),
      accepted: body.accepted,
      timestamp: body.timestamp || new Date().toISOString(),
      user_agent: typeof body.userAgent === 'string' ? body.userAgent.slice(0, 500) : '',
      ip_address: ip,
      source: 'trabalhe_conosco',
      form_data: body.formData || null,
    }

    try {
      const supabase = await createClient()
      const { error } = await supabase.from('consent_logs').insert(consentRecord)

      if (error) {
        console.error('Erro Supabase:', error)
      }
    } catch (dbError) {
      console.error('Erro ao conectar ao Supabase:', dbError)
    }

    return NextResponse.json({
      success: true,
      message: 'Consentimento registrado',
      logged: true,
    })
  } catch (error) {
    console.error('Erro na API de consentimento:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')

    if (!type) {
      return NextResponse.json(
        { success: false, error: 'Tipo não especificado' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Use localStorage para verificar consentimentos no cliente',
    })
  } catch (error) {
    console.error('Erro:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno' },
      { status: 500 }
    )
  }
}
