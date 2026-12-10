import { addDietHistory, deleteDietHistory } from '../../lib/history'
import { formatDietText } from '../../lib/historyFormat'
import HistoryPanel from './HistoryPanel'

export default function DietHistoryPanel({ clientId, dietEntries, history, onChange }) {
  return (
    <HistoryPanel
      kindLabel="Dieta"
      pdfSubtitle="Histórico de dieta"
      placeholder='Ej. "Dieta agosto - déficit"'
      history={history}
      nameField="nombre_dieta"
      hasCurrent={dietEntries.length > 0}
      buildContent={() => formatDietText(dietEntries)}
      onSave={(nombre, contenido) => addDietHistory(clientId, nombre, contenido)}
      onDelete={deleteDietHistory}
      onChange={onChange}
    />
  )
}
