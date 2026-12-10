import { addRoutineHistory, deleteRoutineHistory } from '../../lib/history'
import { formatRoutineText } from '../../lib/historyFormat'
import HistoryPanel from './HistoryPanel'

export default function RoutineHistoryPanel({ clientId, routineEntries, history, onChange }) {
  return (
    <HistoryPanel
      kindLabel="Rutina"
      pdfSubtitle="Histórico de rutina"
      placeholder='Ej. "Mesociclo 1 - Fuerza"'
      history={history}
      nameField="nombre_rutina"
      hasCurrent={routineEntries.length > 0}
      buildContent={() => formatRoutineText(routineEntries)}
      onSave={(nombre, contenido) => addRoutineHistory(clientId, nombre, contenido)}
      onDelete={deleteRoutineHistory}
      onChange={onChange}
    />
  )
}
