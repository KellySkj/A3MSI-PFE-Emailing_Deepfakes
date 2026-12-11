export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('fr-FR')
}

export function formatNumber(value: number) {
  return value.toLocaleString('fr-FR')
}

/** Renvoie un pourcentage (0-100) ou 0 si total nul ou valeur non mesurée (null). */
export function percent(value: number | null, total: number) {
  return value !== null && total > 0 ? (value / total) * 100 : 0
}

/** « 12,5 % », ou « — » si total nul ou valeur non mesurée (null). */
export function formatRate(value: number | null, total: number) {
  return value !== null && total > 0 ? `${percent(value, total).toFixed(1).replace('.', ',')} %` : '—'
}

/** Export CSV compatible Excel (séparateur « ; », BOM UTF-8, protection injection de formules). */
export function downloadCSV(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          let text = String(value)
          if (/^[=+\-@\t\r\n]/.test(text)) text = "'" + text
          return `"${text.replace(/"/g, '""')}"`
        })
        .join(';'),
    )
    .join('\n')

  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
