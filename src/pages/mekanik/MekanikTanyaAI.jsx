import AppLayout from '../../components/AppLayout';
import MekanikShell from '../../components/MekanikShell';
import TanyaAIChat from './tanya-ai/TanyaAIChat';
import { useTanyaAI } from './tanya-ai/useTanyaAI';

export default function MekanikTanyaAI() {
  const chat = useTanyaAI();

  return (
    <AppLayout hideNavigation>
      <MekanikShell activePath="/mekanik/tanya-ai">
        <TanyaAIChat {...chat} />
      </MekanikShell>
    </AppLayout>
  );
}
