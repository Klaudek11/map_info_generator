import { useProjectStore } from './state/projectStore'
import StartScreen from './components/StartScreen'
import EditorShell from './components/EditorShell'

export default function App(): JSX.Element {
  const path = useProjectStore((s) => s.path)
  return path ? <EditorShell /> : <StartScreen />
}
