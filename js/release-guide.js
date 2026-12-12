export const releaseGuide = {
    plannerOverview: {
        title: 'Riepilogo',
        tooltip: 'Quanto lavoro resta in calendario e fino a dove arriva il Gantt.',
        question: 'Quanto lavoro resta e fino a quando è pianificato?',
        explanation: [
            'Impegno totale è la somma del lavoro ancora allocato nel Gantt. Per ProfAssistant sono ore-equivalenti di pianificazione, non le ore già osservate e nemmeno le ore di presenza di una persona.',
            'Capacità settimanale è quanto lavoro il piano può allocare in una settimana. Durata e Conclusione stimata descrivono il calendario risultante. Non dicono quando il prodotto potrà essere rilasciato: per quello contano anche le verifiche e le attese, raccolte in Previsioni e Gate.'
        ],
        example: {
            title: 'Capire quanto è impegnato il calendario',
            steps: [
                'Apri Sezioni → Riepilogo e leggi insieme Impegno totale e Capacità settimanale.',
                'Guarda Durata e Conclusione stimata, poi apri Gantt per vedere dove cade l’ultimo modulo. Questa è la fine del lavoro schedulato, non la data del lancio.'
            ]
        }
    },
    releaseDashboardTitle: {
        title: 'Stato del rilascio',
        tooltip: 'Fonte delle informazioni e capacità usata per pianificare.',
        question: 'A quale versione si riferisce il piano che sto leggendo?',
        explanation: [
            'L’intestazione indica la versione del codice presa come riferimento, la data della verifica e lo stato di pubblicazione del piano. Sono informazioni sulla fonte dei dati: un piano ben verificato o pubblicato non rende da solo il prodotto pronto.',
            'Le ore lorde indicano la capacità complessiva considerata; la parte pianificata alimenta il calendario e la riserva rimane disponibile per gli imprevisti. Non sommare la riserva alle ore già allocabili.'
        ],
        example: {
            title: 'Verificare se due persone stanno leggendo la stessa fotografia',
            steps: [
                'In Stato del rilascio confronta con l’altra persona la riga del repository, il codice della versione e la data dopo stato verificato.',
                'Se le fonti coincidono, confronta le ore pianificate e di riserva. Se la fonte è diversa, vai a Che cosa è cambiato prima di discutere una differenza nei numeri.'
            ]
        }
    },
    releaseScopeCards: {
        title: 'Perimetri',
        tooltip: 'Che cosa comprende ciascun rilascio, quanto è fatto e se si può procedere.',
        question: 'Il pilot e il lancio pubblico misurano la stessa cosa?',
        explanation: [
            'Il perimetro è l’insieme delle funzioni incluse: Pilot v1 è la prova controllata, MVP pubblico v1 è la prima versione pubblica e Visione completa nota comprende anche le estensioni future già individuate.',
            'La completezza risponde a «quanto è già fatto di ciò che questo rilascio richiede?». L’ampiezza risponde a «quanta parte della Visione comprende questo rilascio?». L’idoneità al rilascio risponde a una terza domanda: «sono state verificate tutte le condizioni per procedere?». Le tre misure non sono intercambiabili.'
        ],
        example: {
            title: 'Posso avviare il pilot?',
            steps: [
                'In Perimetri confronta Pilot v1 e MVP pubblico v1: leggi sia avanzamento sia ampiezza. Il pubblico include più lavoro, anche ancora da fare, quindi può mostrare un avanzamento più basso senza che sia andato perso alcun risultato.',
                'Nella scheda Pilot v1 leggi la riga sulla readiness per capire se il pilot è pronto.',
                'Se la scheda indica che non è pronto, apri Gate e cerca Readiness pilot controllato: i criteri e le evidenze mancanti spiegano che cosa bisogna verificare prima di procedere.'
            ]
        }
    },
    releaseMetricSemantics: {
        title: 'Come leggere queste misure',
        tooltip: 'Perché percentuali, ore e condizioni di rilascio non sono la stessa misura.',
        question: 'Perché la percentuale non corrisponde alle ore lavorate?',
        explanation: [
            'Un work package (WP) è un’area di lavoro con un risultato definito. Il suo peso funzionale indica quanto conta quel risultato nel piano. La completezza combina il peso e lo stato dei risultati inclusi; le ore servono invece a programmare il lavoro.',
            'La percentuale accanto a un’attività settimanale descrive lo stato del suo WP alla data indicata, non quanto si è fatto in quella settimana. Un gate è un insieme di condizioni da verificare prima di procedere: se ne resta aperto uno obbligatorio, una percentuale alta non basta.'
        ],
        example: {
            title: 'Leggere una scheda in una settimana futura',
            steps: [
                'Apri dal Gantt una barra di un modulo futuro e scegli un’attività nel Dettaglio settimanale.',
                'Leggi Ore pianificate per quella settimana e apri Stato WP oggi per vedere lo stato e la sua data. La seconda misura non è prevista in aumento soltanto perché la settimana è più avanti.'
            ]
        }
    },
    releaseChangesTitle: {
        title: 'Che cosa è cambiato',
        tooltip: 'Le differenze fra le due versioni indicate, compreso ciò che non è cambiato.',
        question: 'Che cosa è cambiato dall’ultima versione con cui stiamo facendo il confronto?',
        explanation: [
            'Il periodo all’inizio indica esattamente le due fotografie messe a confronto. La sezione rende esplicito che cosa è variato, che cosa è rimasto uguale e che cosa non può essere confrontato alle stesse condizioni.',
            'Una variazione di ore non equivale a una variazione della data di lancio: si può togliere dal calendario un lavoro già svolto senza spostare un’attesa o chiudere una verifica. Per ricostruire decisioni più vecchie, usa Storico.'
        ],
        example: {
            title: 'Spiegare perché il lavoro residuo è sceso ma le finestre no',
            steps: [
                'In Che cosa è cambiato leggi prima gli estremi del confronto, poi espandi la voce del Gantt e confronta Prima e Ora.',
                'Nel piano ProfAssistant, usa il confronto sul residuo per vedere il lavoro tolto dal calendario; nella voce Previsioni verifica se le finestre di rilascio sono rimaste invariate.'
            ]
        }
    },
    releaseStateTitle: {
        title: 'Che cosa significa oggi',
        tooltip: 'Che cosa si può usare adesso, che cosa manca e qual è il prossimo passo.',
        question: 'Che cosa posso provare oggi e che cosa non posso ancora promettere?',
        explanation: [
            'Già utilizzabile elenca i risultati osservati, con il loro contesto. Parziale o dormiente raccoglie ciò che esiste solo in parte oppure non è attivo. Una funzione provata nell’ambiente di sviluppo non è automaticamente disponibile in produzione.',
            'Blocca il prossimo gate e Prossimo passo aiutano a scegliere che cosa verificare adesso. Per conoscere la condizione precisa del via libera, apri la voce corrispondente in Gate.'
        ],
        example: {
            title: 'Distinguere una prova di sviluppo da un pilot',
            steps: [
                'Apri Che cosa significa oggi e cerca la ripresa del colloquio in Già utilizzabile. Leggi in quale ambiente è stata provata.',
                'Confrontala con Blocca il prossimo gate: un colloquio riprendibile in sviluppo non sostituisce le verifiche per utenti reali. Parti da Prossimo passo per capire che prova chiedere al team.'
            ]
        }
    },
    criticalPathTitle: {
        title: 'Percorso critico',
        tooltip: 'Le dipendenze che fanno slittare una tappa e i lavori che possono affiancarle.',
        question: 'Che cosa deve succedere prima, e che cosa può andare avanti in parallelo?',
        explanation: [
            'Il percorso critico evidenzia dipendenze che condizionano le prossime tappe. Non è un elenco di tutto il lavoro e non dice che ogni attività debba aspettare la precedente. Un filone può avanzare in parallelo e dover comunque essere pronto quando confluisce in una verifica comune.',
            'Per decidere se aspettare o procedere, leggi la sequenza e il punto di convergenza; apri il work package interessato per trovare il suo residuo e le dipendenze decisive. Lo stato percentuale descrive il WP, non il peso del ritardo.'
        ],
        example: {
            title: 'Capire quale prova è prematura',
            steps: [
                'Apri Percorso critico e leggi la sequenza relativa alla ricerca dei percorsi nel prototipo: prima le verifiche tecniche, poi la calibrazione della qualità, infine la prova integrata.',
                'Confronta la sequenza con i filoni che convergono nei gate. Una verifica operativa può avanzare nel frattempo; una prova integrata non sostituisce la calibrazione che deve precederla.'
            ]
        }
    },
    forecastTitle: {
        title: 'Previsioni',
        tooltip: 'Finestre possibili per il pilot e il lancio, non date confermate.',
        question: 'Quale finestra posso usare per programmare il pilot?',
        explanation: [
            'Il minimo teorico è lo scenario più rapido se le condizioni si allineano. La finestra realistica è il riferimento di lavoro; quella prudenziale considera più margine per ritardi o verifiche. Sono previsioni, non un impegno.',
            'Le finestre tengono distinti il pilot controllato, l’eventuale pilot pagante e il rilascio pubblico. Oltre al lavoro nel Gantt, possono dipendere da approvazioni, reclutamento o dal tempo necessario a osservare gli esiti del pilot.'
        ],
        example: {
            title: 'Preparare una finestra di lavoro senza promettere una data',
            steps: [
                'In Previsioni cerca Avvio pilot controllato. Leggi Realistico e Prudenziale, poi la nota sotto le finestre per sapere se sono approvate o condizionate.',
                'In Gate controlla che cosa rimane aperto. Usa la finestra realistica per preparare il lavoro; per comunicare un avvio serve una decisione sulla base delle verifiche, non la sola fine del Gantt.'
            ]
        }
    },
    workPackagesTitle: {
        title: 'Work package',
        tooltip: 'Risultato, prove, lavoro residuo e attività collegate per ogni area.',
        question: 'Quale lavoro manca in questa area, e dove trovo le attività che lo compongono?',
        explanation: [
            'Ogni WP raccoglie un risultato, lo stato reale, il lavoro che resta, la stima di consegna e le prove disponibili. Leggi prima che cosa è già disponibile e che cosa rimane da fare; la percentuale da sola non distingue un prototipo da una prova completa.',
            'Attività collegate porta al titolo nell’indice del Gantt e, dove c’è una collocazione, alla settimana o allo storico. Una stessa attività può contribuire a più WP senza valere più volte nel calendario. Un WP futuro può non avere ancora attività nel Gantt.'
        ],
        example: {
            title: 'Verificare un risultato parziale senza aprire un nuovo lavoro',
            steps: [
                'Apri Work package e trova Onboarding riprendibile e profilo base correggibile. Confronta Stato reale e Resta da fare per separare i risultati provati dal lavoro ancora richiesto.',
                'Espandi Attività collegate. Scegli un titolo per risalire al suo modulo, oppure usa il rimando all’intervallo attestato o alla settimana, se presente.'
            ]
        }
    },
    releaseActualWorkTitle: {
        title: 'Consuntivo attestato',
        tooltip: 'Che cosa è stato registrato e quanto tempo coprono davvero le attività.',
        question: 'Quanto tempo è stato coperto e che cosa è stato fatto?',
        explanation: [
            'La fascia attestata va dal primo inizio all’ultima fine e può includere pause. Tempo coperto, chiamato unione nel Consuntivo attestato, conta solo il tempo coperto dalle attività, una sola volta se si sovrappongono. La somma task aggiunge invece tutte le singole durate, anche quelle parallele.',
            'Per esempio, due attività dalle 9:00 alle 10:00 e dalle 9:30 alle 10:30 coprono un’ora e mezza, ma sommano due ore di task. Una durata non collocata non diventa una fascia oraria. Le registrazioni hanno fonti e prove, ma non ricostruiscono il lavoro non tracciato.'
        ],
        example: {
            title: 'Leggere una giornata con attività sovrapposte',
            steps: [
                'In Consuntivo attestato apri una giornata con più ruoli, come il 10 novembre nel piano ProfAssistant. Confronta Somma task e unione prima di leggere le singole attività.',
                'Apri Totali per issue, PR e work package per cercare un riferimento specifico. Non sommare queste viste: la stessa registrazione può comparire sotto la sua issue e sotto la sua PR.'
            ]
        }
    },
    gatesTitle: {
        title: 'Gate',
        tooltip: 'Condizioni da verificare prima di procedere e prove già disponibili.',
        question: 'Perché non possiamo ancora dare il via libera?',
        explanation: [
            'Un gate elenca le condizioni da verificare prima di un passaggio. Lo stato riassume l’esito; i criteri nell’elenco dicono che cosa deve essere provato. Un WP collegato contribuisce, ma il suo avanzamento o completamento non supera automaticamente il gate.',
            'Per decidere se procedere occorre guardare i gate applicabili a quella tappa, non solo il primo che risulta chiuso. I requisiti del pilot controllato e del pilot pagante, per esempio, non sono identici.'
        ],
        example: {
            title: 'Capire quale evidenza serve per il pilot controllato',
            steps: [
                'In Gate espandi Readiness pilot controllato e leggi i criteri relativi ad accesso, qualità e operatività.',
                'Segui un Work package collegato per trovare il lavoro e le prove disponibili. Torna ai criteri del gate per distinguere una consegna utile da un’autorizzazione effettiva.'
            ]
        }
    },
    milestonesTitle: {
        title: 'Milestone',
        tooltip: 'Tappe del rilascio e verifiche da superare per raggiungerle.',
        question: 'Qual è la prossima tappa e da che cosa dipende?',
        explanation: [
            'Una milestone è una tappa riconoscibile, come ottenere un candidato pronto o avviare un pilot. Riassume un risultato, non le sue ore di lavoro. La finestra mostrata, quando presente, è quella della previsione collegata.',
            'Alcune tappe rimandano direttamente a un WP; altre riuniscono più verifiche. In quel caso i gate collegati spiegano meglio il risultato necessario di un semplice elenco di attività.'
        ],
        example: {
            title: 'Distinguere il candidato pronto dall’avvio effettivo',
            steps: [
                'In Milestone confronta Release candidate pilot-ready e Pilot controllato avviato. Leggi le descrizioni: preparare un candidato e far partire il pilot non sono la stessa tappa.',
                'Apri un collegamento sotto Gate collegati e relativi work package per vedere i criteri della tappa. Confronta l’eventuale finestra con lo stato reale dei gate.'
            ]
        }
    },
    releaseHistoryTitle: {
        title: 'Storico e variazioni di perimetro',
        tooltip: 'Le decisioni registrate nel tempo e i cambi a ciò che il piano include.',
        question: 'Quando è cambiata questa decisione o il modo di contare le percentuali?',
        explanation: [
            'Lo storico è il registro delle revisioni e delle scelte. Che cosa è cambiato confronta due versioni indicate; lo storico permette di risalire a passaggi precedenti e capire perché una previsione, un perimetro o un riferimento sia stato aggiornato.',
            'Se cambia il lavoro incluso in una percentuale o il suo peso, cambia la base del confronto. Un valore più basso dopo quella revisione non prova, da solo, che sia stato perso lavoro.'
        ],
        example: {
            title: 'Controllare se due percentuali storiche sono confrontabili',
            steps: [
                'Apri Storico e variazioni di perimetro e cerca una voce relativa al perimetro del Pilot. Leggi il passaggio Da/A o la nota sul denominatore.',
                'Confronta con la scheda Pilot v1 in Perimetri. Se la base è cambiata, usa la nota storica per spiegare la differenza, non un semplice confronto in punti percentuali.'
            ]
        }
    },
    ganttTitle: {
        title: 'Diagramma di Gantt',
        tooltip: 'Vista d’insieme dei moduli e accesso alle singole attività.',
        question: 'Questa attività era già stata fatta o devo ancora cercarla nel futuro?',
        explanation: [
            'Ogni riga del Gantt è un modulo o un gruppo storico. La barra mostra il suo periodo e apre il dettaglio settimanale. Per trovare un’attività per nome, usa l’indice: una riga di modulo può includerne diverse.',
            'Nell’indice puoi trovare un rimando alla settimana, allo storico o entrambi, se esistono. Un’attività completata senza registrazione datata non è un’attività ancora da fare: usa i riferimenti e il WP per controllare la prova, senza assegnarle una settimana.'
        ],
        example: {
            title: 'Controllare se l’attivazione del prototipo è ancora da pianificare',
            steps: [
                'In Gantt apri Indice delle attività e dei work package, poi cerca l’attività di attivazione nel modulo Attivazione consapevole e gate LPD.',
                'Nel piano ProfAssistant è segnata completata, senza registrazione datata associata. Segui il WP o le issue esposte per approfondire. Non confonderla con le attività residue del modulo o con il gate del pilot.'
            ]
        }
    },
    weekDetail: {
        title: 'Dettaglio settimanale',
        tooltip: 'Allocazioni future oppure attività e intervalli attestati della settimana.',
        question: 'Quale consegna ha chiuso il lavoro, e dove ne vedo le prove?',
        explanation: [
            'Aprendo una barra del Gantt, il dettaglio mostra le settimane del modulo o dello storico. Nel futuro trovi ore pianificate e WP; non sono appuntamenti a orari definiti. Nello storico trovi giorni, fascia attestata e Tempo coperto, con i singoli intervalli sotto Cosa è stato fatto.',
            'I collegamenti a issue e PR, quando presenti, permettono di risalire alla richiesta e alla proposta di modifica che l’ha affrontata. Controlla in GitHub che la PR sia stata integrata e che cosa copra: un riferimento da solo non prova che tutto il WP sia concluso.'
        ],
        example: {
            title: 'Rispondere con una PR, non soltanto con un totale di ore',
            steps: [
                'Nel Gantt apri una barra storica. Nel piano ProfAssistant, scegli Ripresa - Esiti misti e recupero selettivo LPD, poi la settimana del 9 novembre e Cosa è stato fatto sotto martedì 10 novembre.',
                'Leggi il risultato e segui la PR per verificarne lo stato e il perimetro. Usa Torna al Gantt per rientrare alla barra esatta da cui sei partito.'
            ]
        }
    }
};

export const releaseGuideCases = {
    title: 'Casi d’uso',
    cases: [
        {
            title: 'Qual è la prossima attività in piano?',
            need: 'Vuoi capire da quale lavoro partire, in quale settimana è previsto e se è già possibile avviarlo.',
            steps: [
                'In Stato del rilascio leggi la data dopo stato verificato. In Gantt usa la colonna Periodo per trovare, a partire da quella data, il primo modulo con lavoro residuo. Salta le righe storiche e le settimane di solo recupero: la prima riga del Gantt non è necessariamente lavoro futuro.',
                'Apri la barra del modulo. Nel Dettaglio settimanale controlla le date della settimana e leggi le attività con Ore pianificate. Nel piano ProfAssistant verificato il 9 dicembre, la settimana 14–20 dicembre di Onda 5 - Validazione prodotto e design dei gate live inizia con QA incrociata del pacchetto Word e preparazione del gate PO pilot-ready, stimata in 8 ore-equivalenti. È un’allocazione, non un appuntamento.',
                'Dalla scheda dell’attività apri il collegamento al Work package. Nell’esempio è Definizione e validazione Documento di Progetto: confronta Risultato concreto, Resta da fare e Dipendenze decisive. Se trovi una issue pertinente, aprila e leggi i criteri di accettazione disponibili.',
                'Se il lavoro dipende da una decisione, da una prova o da una consegna altrui, controlla il criterio in Gate e, se serve, il suo posto nel Percorso critico. Nell’esempio si può preparare la revisione in parallelo; il via libera è un passaggio distinto, da verificare in Baseline prodotto pilot-ready.'
            ],
            result: 'Annota attività, settimana, WP e issue se disponibile, risultato atteso e condizione ancora da soddisfare. Se nell’Indice delle attività e dei work package manca una collocazione, indica «senza settimana pianificata» e chiedi conferma prima di proporre una data.'
        },
        {
            title: 'Che cosa possiamo fare mentre una dipendenza è bloccata?',
            need: 'Una verifica è in attesa; vuoi distinguere il lavoro che può avanzare da quello che deve aspettare.',
            steps: [
                'In Che cosa significa oggi leggi Blocca il prossimo gate. Apri Gate, trova la verifica citata e individua il criterio mancante: per esempio una prova tecnica, un’approvazione o il reclutamento.',
                'In Percorso critico distingui ciò che deve succedere in sequenza dai filoni che convergono più avanti. Se una prova integrata della ricerca dei percorsi attende la calibrazione della qualità, controlla se il filone operativo ha lavoro autonomo.',
                'Apri il Work package del lavoro candidato e leggi Dipendenze decisive e Resta da fare. Usa Attività collegate per cercare una settimana. Se un’attività è indipendente ma prevista più avanti, trattala come proposta di anticipo, non come modifica già approvata.'
            ],
            result: 'Porta al team due indicazioni separate: che cosa resta bloccato e quale attività indipendente è pronta, oppure può essere proposta per un anticipo.'
        },
        {
            title: 'Questa attività è già stata svolta e quale PR la documenta?',
            need: 'Vuoi evitare di riprogrammare un lavoro già fatto e ritrovare una prova leggibile della consegna.',
            steps: [
                'Dal Work package apri Attività collegate oppure cerca il titolo nell’Indice delle attività e dei work package sotto Gantt. Un rimando storico mostra che c’è lavoro attestato; una settimana futura indica il lavoro che il piano prevede ancora.',
                'Apri il rimando storico. Per esempio, da Ripresa - Esiti misti e recupero selettivo LPD vai alla settimana del 9 novembre e apri Cosa è stato fatto sotto martedì 10 novembre. Da lì puoi distinguere le attività e seguire le PR #273 e #277.',
                'In GitHub controlla se la PR è stata integrata e quale comportamento documenta. Torna al WP e confronta la prova con Stato reale e Resta da fare: una consegna può chiudere quella parte e lasciare altre prove o attività aperte.'
            ],
            result: 'Riporta il risultato riscontrato, la PR e gli eventuali limiti. Se l’attività è marcata completata ma senza registrazione datata, cita il riferimento disponibile e lascia la data come non attestata.'
        },
        {
            title: 'Come spiego al team che il lavoro o la previsione sono cambiati?',
            need: 'Devi dare un aggiornamento breve senza confondere un cambio al calendario con una nuova data di rilascio.',
            steps: [
                'In Che cosa è cambiato leggi quali due versioni sono confrontate. Cerca la variazione in Gantt o Previsioni e controlla Prima e Ora. Usa Storico e variazioni di perimetro se devi spiegare una decisione anteriore a quel confronto.',
                'In Gantt apri il modulo interessato e confronta le Ore pianificate del Dettaglio settimanale con ciò che è stato tolto o aggiunto. Se la causa è lavoro già svolto, cerca una conferma nel Consuntivo attestato.',
                'In Previsioni verifica se è cambiata la finestra della tappa rilevante. In Gate controlla se resta una condizione aperta. Nel piano ProfAssistant il residuo è sceso dopo il controllo delle attività future, mentre le finestre di rilascio sono rimaste invariate.'
            ],
            result: 'Comunica quale lavoro è cambiato, quale settimana ne risente e se la finestra è cambiata o no. Indica separatamente i blocchi e le decisioni ancora necessarie.'
        }
    ]
};
