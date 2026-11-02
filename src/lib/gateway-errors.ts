/**
 * Erro lançado quando o gateway responde que a transação não existe.
 *
 * Distinguir "não existe" de "não consegui falar com o gateway" importa na
 * consulta de status: uma transação inexistente não vai aparecer nunca,
 * então a loja para de perguntar e avisa o cliente em vez de ficar
 * carregando para sempre.
 */
export class TransactionNotFoundError extends Error {
  constructor(message = 'Transação não encontrada no gateway') {
    super(message)
    this.name = 'TransactionNotFoundError'
  }
}

/**
 * True quando a falha significa "o gateway não conhece essa transação".
 * Cobre os erros próprios de cada gateway (que carregam o status HTTP) e o
 * TransactionNotFoundError lançado pelas bibliotecas sem status.
 */
export function isTransactionNotFound(error: unknown) {
  if (error instanceof TransactionNotFoundError) return true
  const status = (error as { status?: unknown })?.status
  return typeof status === 'number' && status === 404
}
