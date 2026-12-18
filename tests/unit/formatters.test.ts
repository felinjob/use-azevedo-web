import { describe, expect, it } from 'vitest'
import {
  applyCepMask,
  applyCpfMask,
  applyPhoneMask,
  formatCurrency,
  formatCurrencyValue,
  formatDate,
  formatPhoneInternational,
  sanitizeDigits,
} from '@/lib/formatters'

describe('formatters — moeda, data e sanitização', () => {
  it('formata valores monetários em BRL com e sem prefixo', () => {
    expect(formatCurrency(199.9)).toBe('R$ 199,90')
    expect(formatCurrency(0)).toBe('R$ 0,00')
    expect(formatCurrencyValue(199.9)).toBe('199,90')
  })

  it('formata datas no padrão pt-BR', () => {
    expect(formatDate('2026-10-01T12:00:00Z')).toBe('01/10/2026')
  })

  it('sanitiza dígitos e formata telefone internacional (incluindo DDD 55 e +55)', () => {
    expect(sanitizeDigits('(21) 99999-8888')).toBe('21999998888')
    expect(formatPhoneInternational('(21) 99999-8888')).toBe('+5521999998888')
    expect(formatPhoneInternational('+55 21 99999-8888')).toBe('+5521999998888')
    expect(formatPhoneInternational('552133334444')).toBe('+552133334444')
    expect(formatPhoneInternational('(55) 99999-8888')).toBe('+5555999998888')
    expect(formatPhoneInternational('(55) 3333-4444')).toBe('+555533334444')
    expect(formatPhoneInternational('+55 (55) 99999-8888')).toBe('+5555999998888')
  })
})

describe('applyCpfMask', () => {
  it('formata CPF completo e parcial corretamente', () => {
    expect(applyCpfMask('')).toBe('')
    expect(applyCpfMask('529')).toBe('529')
    expect(applyCpfMask('5299')).toBe('529.9')
    expect(applyCpfMask('5299822')).toBe('529.982.2')
    expect(applyCpfMask('5299822472')).toBe('529.982.247-2')
    expect(applyCpfMask('52998224725')).toBe('529.982.247-25')
  })

  it('aceita colagem com pontuação e trunca acima de 11 dígitos', () => {
    expect(applyCpfMask('529.982.247-25')).toBe('529.982.247-25')
    expect(applyCpfMask('52998224725999')).toBe('529.982.247-25')
    expect(applyCpfMask('529.982.247-25 extra')).toBe('529.982.247-25')
  })
})

describe('applyPhoneMask', () => {
  it('formata celular (11 dígitos) e fixo (10 dígitos)', () => {
    expect(applyPhoneMask('')).toBe('')
    expect(applyPhoneMask('21')).toBe('21')
    expect(applyPhoneMask('219')).toBe('(21) 9')
    expect(applyPhoneMask('2133334444')).toBe('(21) 3333-4444')
    expect(applyPhoneMask('21999998888')).toBe('(21) 99999-8888')
  })

  it('aceita colagem formatada, remove DDI +55 em autofill e preserva DDD 55', () => {
    expect(applyPhoneMask('(21) 99999-8888')).toBe('(21) 99999-8888')
    expect(applyPhoneMask('21999998888123')).toBe('(21) 99999-8888')
    expect(applyPhoneMask('+55 (21) 99999-8888')).toBe('(21) 99999-8888')
    expect(applyPhoneMask('5521999998888')).toBe('(21) 99999-8888')
    expect(applyPhoneMask('+55 (21) 3333-4444')).toBe('(21) 3333-4444')
    expect(applyPhoneMask('(55) 99999-8888')).toBe('(55) 99999-8888')
    expect(applyPhoneMask('+55 (55) 99999-8888')).toBe('(55) 99999-8888')
  })
})

describe('applyCepMask', () => {
  it('formata CEP parcial e completo', () => {
    expect(applyCepMask('')).toBe('')
    expect(applyCepMask('22041')).toBe('22041')
    expect(applyCepMask('220410')).toBe('22041-0')
    expect(applyCepMask('22041001')).toBe('22041-001')
  })

  it('aceita colagem com hífen e trunca acima de 8 dígitos', () => {
    expect(applyCepMask('22041-001')).toBe('22041-001')
    expect(applyCepMask('22041-00199')).toBe('22041-001')
  })
})
