// Conexão com o Supabase. Ainda não é usada: o app roda com dados de exemplo
// (USAR_MOCK em dados.js). Na etapa do banco, as chaves entram no .env.local e
// só o dados.js passa a importar este arquivo.
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = url && key ? createClient(url, key) : null
