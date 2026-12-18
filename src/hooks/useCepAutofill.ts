'use client'

import { useEffect, useRef, useState } from 'react'
import { Control, UseFormSetValue, useWatch } from 'react-hook-form'
import { sanitizeDigits } from '@/lib/formatters'
import { fetchAddressByCep } from '@/lib/shipping'
import type { CheckoutFormData } from '@/lib/validations/checkout'

interface UseCepAutofillParams {
  control: Control<CheckoutFormData>
  setValue: UseFormSetValue<CheckoutFormData>
}

interface UseCepAutofillResult {
  zipCode: string
  state: string
  validZip: boolean
  isLoadingCep: boolean
}

/**
 * Sincroniza a consulta ViaCEP com os campos de endereço do formulário de checkout,
 * usando `useWatch` (compatível com React Compiler) para evitar re-renders desnecessários.
 */
export function useCepAutofill({
  control,
  setValue,
}: UseCepAutofillParams): UseCepAutofillResult {
  const zipCode = useWatch({ control, name: 'address.zipCode' }) ?? ''
  const state = useWatch({ control, name: 'address.state' }) ?? ''
  const [isLoadingCep, setIsLoadingCep] = useState(false)
  const lastFetchedCepRef = useRef<string>('')

  const cleanCep = sanitizeDigits(zipCode)
  const validZip = cleanCep.length === 8

  useEffect(() => {
    if (!validZip || cleanCep === lastFetchedCepRef.current) {
      return
    }

    let cancelled = false

    const lookupAddress = async () => {
      setIsLoadingCep(true)
      try {
        const address = await fetchAddressByCep(cleanCep)
        if (cancelled || !address) return

        lastFetchedCepRef.current = cleanCep
        setValue('address.street', address.logradouro ?? '', { shouldValidate: true })
        setValue('address.neighborhood', address.bairro ?? '', { shouldValidate: true })
        setValue('address.city', address.localidade ?? '', { shouldValidate: true })
        setValue('address.state', address.uf ?? '', { shouldValidate: true })
      } finally {
        if (!cancelled) {
          setIsLoadingCep(false)
        }
      }
    }

    lookupAddress()

    return () => {
      cancelled = true
    }
  }, [cleanCep, validZip, setValue])

  return {
    zipCode,
    state,
    validZip,
    isLoadingCep,
  }
}
