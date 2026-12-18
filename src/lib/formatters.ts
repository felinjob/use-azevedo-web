/**
 * Formatação centralizada de valores monetários e datas para o padrão brasileiro.
 * Toda formatação de moeda/data do projeto deve utilizar estas funções
 * em vez de `.toFixed(2).replace('.', ',')` inline.
 */

/**
 * Formata um valor numérico para o padrão de moeda brasileira (BRL).
 * @param value - Valor numérico a ser formatado.
 * @returns String formatada como "R$ 199,90".
 *
 * @example
 * formatCurrency(199.9) // "R$ 199,90"
 * formatCurrency(0)     // "R$ 0,00"
 */
export function formatCurrency(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`
}

/**
 * Formata apenas o valor numérico sem o prefixo "R$".
 * Útil para composições de string onde o prefixo já está presente no JSX.
 * @param value - Valor numérico a ser formatado.
 * @returns String formatada como "199,90".
 */
export function formatCurrencyValue(value: number): string {
  return value.toFixed(2).replace('.', ',')
}

/**
 * Formata uma data para o padrão brasileiro (dd/mm/aaaa).
 * @param date - Data a ser formatada (Date, string ISO ou timestamp).
 * @returns String no formato "01/10/2026".
 */
export function formatDate(date: Date | string | number): string {
  return new Date(date).toLocaleDateString('pt-BR')
}

/**
 * Remove caracteres não-numéricos de uma string.
 * Útil para sanitizar CPF, telefone e CEP antes de salvar no banco.
 * @param value - String a ser limpa.
 * @returns Apenas os dígitos.
 */
export function sanitizeDigits(value: string): string {
  return value.replace(/\D/g, '')
}

/**
 * Formata telefone brasileiro para padrão internacional (+55...).
 * Preserva `+55` apenas quando já há DDI (12+ dígitos iniciados por `55`);
 * telefones nacionais de 10–11 dígitos (inclusive DDD 55) sempre recebem `+55`.
 * @param phone - Telefone limpo ou formatado.
 * @returns String no formato "+5521999999999" ou "+5555999999999".
 */
export function formatPhoneInternational(phone: string): string {
  const clean = sanitizeDigits(phone)
  if (clean.length >= 12 && clean.startsWith('55')) {
    return `+${clean}`
  }
  return `+55${clean}`
}

/**
 * Aplica máscara de CPF (`000.000.000-00`), truncando em 11 dígitos.
 * Aceita entrada parcial ou colagem com caracteres especiais.
 */
export function applyCpfMask(value: string): string {
  const digits = sanitizeDigits(value).slice(0, 11)
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

/**
 * Aplica máscara de telefone brasileiro (`(00) 00000-0000` ou `(00) 0000-0000`),
 * removendo DDI `55` em colagens/autofill com `+55` (> 11 dígitos) antes de truncar em 11 dígitos.
 */
export function applyPhoneMask(value: string): string {
  let digits = sanitizeDigits(value)
  if (digits.length > 11 && digits.startsWith('55')) {
    digits = digits.slice(2)
  }
  digits = digits.slice(0, 11)
  return digits
    .replace(/^(\d{2})(\d)/g, '($1) $2')
    .replace(/(\d)(\d{4})$/, '$1-$2')
}

/**
 * Aplica máscara de CEP (`00000-000`), truncando em 8 dígitos.
 * Aceita colagem com ou sem hífen.
 */
export function applyCepMask(value: string): string {
  const digits = sanitizeDigits(value).slice(0, 8)
  return digits.replace(/^(\d{5})(\d)/, '$1-$2')
}
