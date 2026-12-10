// jsPDF descarga con un <a download>, algo que el WebView de Android ignora.
// En la app nativa escribimos el PDF en caché y lo abrimos con el visor del
// sistema; en web se mantiene la descarga de siempre.

const isNativeApp = () =>
  typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.()

// Nombre seguro para el sistema de archivos de Android:
// sin tildes, sin espacios raros y siempre terminado en .pdf
function safeFilename(filename) {
  const base = String(filename || 'documento.pdf')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`
}

// Cerrar el menú de compartir no es un error: el usuario simplemente cancela
const isShareCancel = (error) =>
  /cancel/i.test(String(error?.message || error || ''))

export async function savePdf(doc, filename) {
  if (!isNativeApp()) {
    doc.save(filename)
    return { error: null }
  }

  const path = safeFilename(filename)

  try {
    const { Filesystem, Directory } = await import('@capacitor/filesystem')
    const { Share } = await import('@capacitor/share')

    // "data:application/pdf;filename=...;base64,XXXX" → nos quedamos con XXXX
    const base64 = doc.output('datauristring').split(',')[1]

    await Filesystem.writeFile({
      path,
      data: base64,
      directory: Directory.Cache,
    })

    const { uri } = await Filesystem.getUri({
      path,
      directory: Directory.Cache,
    })

    await Share.share({
      title: filename,
      url: uri,
      dialogTitle: 'Abrir o compartir PDF',
    })

    return { error: null }
  } catch (error) {
    if (isShareCancel(error)) return { error: null }
    return { error }
  }
}