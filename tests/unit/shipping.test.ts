import { afterEach, describe, expect, it, vi } from 'vitest'
import { calculateShippingOptions, fetchAddressByCep } from '@/lib/shipping'

describe('calculateShippingOptions', () => {
  it('inclui MOTOBOY_RJ, SEDEX RJ, PAC RJ e PICKUP para UF RJ (case-insensitive)', () => {
    const options = calculateShippingOptions('22041001', 'rj', false, 0, 150, 'PIX')

    expect(options.map((opt) => opt.id)).toEqual([
      'MOTOBOY_RJ',
      'CORREIOS_SEDEX',
      'CORREIOS_PAC',
      'PICKUP',
    ])
    expect(options.find((o) => o.id === 'MOTOBOY_RJ')?.price).toBe(0)
    expect(options.find((o) => o.id === 'CORREIOS_SEDEX')?.price).toBe(24.9)
    expect(options.find((o) => o.id === 'CORREIOS_PAC')?.price).toBe(18.9)
    expect(options.find((o) => o.id === 'PICKUP')?.price).toBe(0)
  })

  it('omite MOTOBOY_RJ e aplica tarifas interestaduais para fora do RJ', () => {
    const options = calculateShippingOptions('01310100', 'SP', false, 0, 150, 'PIX')

    expect(options.map((opt) => opt.id)).toEqual([
      'CORREIOS_SEDEX',
      'CORREIOS_PAC',
      'PICKUP',
    ])
    expect(options.find((o) => o.id === 'CORREIOS_SEDEX')?.price).toBe(42.5)
    expect(options.find((o) => o.id === 'CORREIOS_PAC')?.price).toBe(26.9)
  })

  it('concede frete grátis no PAC a partir de R$ 199 no PIX e mantém SEDEX cobrado', () => {
    const belowThreshold = calculateShippingOptions('01310100', 'SP', false, 0, 198.99, 'PIX')
    const atThreshold = calculateShippingOptions('01310100', 'SP', false, 0, 199, 'PIX')

    expect(belowThreshold.find((o) => o.id === 'CORREIOS_PAC')?.price).toBe(26.9)
    expect(atThreshold.find((o) => o.id === 'CORREIOS_PAC')?.price).toBe(0)
    expect(atThreshold.find((o) => o.id === 'CORREIOS_SEDEX')?.price).toBe(42.5)
  })

  it('exige subtotal >= R$ 299 para frete grátis no PAC no cartão de crédito', () => {
    const belowThreshold = calculateShippingOptions('22041001', 'RJ', false, 0, 298.99, 'CREDIT_CARD')
    const atThreshold = calculateShippingOptions('22041001', 'RJ', false, 0, 299, 'CREDIT_CARD')

    expect(belowThreshold.find((o) => o.id === 'CORREIOS_PAC')?.price).toBe(18.9)
    expect(atThreshold.find((o) => o.id === 'CORREIOS_PAC')?.price).toBe(0)
  })
})

describe('fetchAddressByCep', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('retorna null sem chamar fetch quando o CEP não tem 8 dígitos', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    const result = await fetchAddressByCep('22041')

    expect(result).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('sanitiza a máscara do CEP e retorna os dados do ViaCEP', async () => {
    const mockPayload = {
      cep: '22041-001',
      logradouro: 'Avenida Atlântica',
      complemento: '',
      bairro: 'Copacabana',
      localidade: 'Rio de Janeiro',
      uf: 'RJ',
      ibge: '3304557',
      gia: '',
      ddd: '21',
      siafi: '6001',
    }
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(mockPayload), { status: 200 })
    )

    const result = await fetchAddressByCep('22041-001')

    expect(fetchSpy).toHaveBeenCalledWith('https://viacep.com.br/ws/22041001/json/')
    expect(result).toEqual(mockPayload)
  })

  it('retorna null quando o ViaCEP responde erro: true ou falha de rede', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ erro: true }), { status: 200 })
    )
    expect(await fetchAddressByCep('00000000')).toBeNull()

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('network down'))
    expect(await fetchAddressByCep('22041001')).toBeNull()
    expect(consoleSpy).toHaveBeenCalled()
  })
})
