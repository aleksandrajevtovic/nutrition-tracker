import {useState} from 'react';
import {dismissBasicFoodOffer} from '../basicFoodsDb';
import {germanError} from '../german';
import {useToast} from './ToastProvider';
import {useDraftGuard} from './UnsavedChangesProvider';
import './BasicFoodLibrary.css';

export default function BasicFoodWelcome({onOpen, onDismiss}: {onOpen: () => void; onDismiss: () => void}) {
  const [busy, setBusy] = useState(false);
  const notify = useToast();
  useDraftGuard('Basislebensmittel', null, busy, 'basic-foods-offer', false);
  return <section className="panel basic-welcome" aria-labelledby="basic-welcome-title"><h2 id="basic-welcome-title">Mit Basislebensmitteln starten</h2>
    <p>Eier, Obst, Gemüse und weitere Basics: Die Grundauswahl ist vorausgewählt. Prüfe sie und übernimm, was du brauchst.</p>
    <div><button type="button" className="primary" disabled={busy} onClick={onOpen}>Auswahl prüfen und übernehmen</button>
      <button type="button" className="secondary" disabled={busy} onClick={async () => {
        if (busy) return;setBusy(true);
        try {await dismissBasicFoodOffer();onDismiss();} catch (error) {notify(germanError(error), 'error');} finally {setBusy(false);}
      }}>Überspringen</button></div><p className="hint">Du findest die Auswahl später unter „Produkte → Basislebensmittel hinzufügen“.</p>
  </section>;
}
