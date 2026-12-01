# Fuentes médicas de la base de conocimiento

Cada enfermedad lleva su hecho `fuente/2` en `backend/kb/`. Esta tabla se genera desde la propia base de conocimiento, así que coincide con lo que usa el motor:

```sh
swipl -g "findall(F-N, (fuente(E,F), enfermedad(E,_,N,_,_,_)), L), sort(L, S), group_pairs_by_key(S, G), forall(member(F-Ns, G), (atomic_list_concat(Ns, ', ', T), format('| ~w | ~w |~n', [F, T])))" -t halt backend/medilog.pl
```

Siglas: **MinSalud** (Ministerio de Salud y Protección Social de Colombia), **INS** (Instituto Nacional de Salud de Colombia), **OMS** (Organización Mundial de la Salud), **CDC** (Centers for Disease Control and Prevention), **NICE** (National Institute for Health and Care Excellence), **ESC** (European Society of Cardiology), **ADA** (American Diabetes Association), **ACG/AGA** (gastroenterología, EE. UU.), **AAD** (American Academy of Dermatology), **AAO-HNS** (otorrinolaringología, EE. UU.), **IDSA** (Infectious Diseases Society of America), **EAU/AUA** (urología, Europa y EE. UU.), **GINA/GOLD** (asma y EPOC).

| Fuente | Enfermedades |
|---|---|
| AAAAI, Stinging Insect Allergy | Reacción local por picadura de insecto |
| AAD, Contact dermatitis: diagnosis and treatment | Dermatitis de contacto |
| AAD, Guidelines of care for atopic dermatitis | Dermatitis atópica |
| AAD, Guidelines of care for the management of acne vulgaris | Acné |
| AAD-NPF, Guidelines of care for psoriasis | Psoriasis |
| AAFP, Diagnosis and Management of Tinea Infections | Micosis de la piel (tiña) |
| AAFP, Hoarseness in Adults | Laringitis aguda |
| AAFP, Impetigo: Diagnosis and Treatment | Impétigo |
| AAFP, Tendinopathies of the Upper Extremity | Tendinitis |
| AAO, Conjunctivitis Preferred Practice Pattern | Conjuntivitis |
| AAO, Stye (hordeolum) patient guidance | Orzuelo |
| AAO-HNS, Clinical Practice Guideline: Acute Otitis Externa | Otitis externa |
| AAO-HNS, Clinical Practice Guideline: BPPV | Vértigo posicional paroxístico benigno |
| AAO-HNS, Clinical Practice Guideline: Bell's Palsy | Parálisis facial periférica (de Bell) |
| AAO-HNS, Clinical Practice Guideline: Earwax (Cerumen Impaction) | Tapón de cerumen |
| AAOS, Management of Carpal Tunnel Syndrome Guideline | Síndrome del túnel carpiano |
| AAP, Clinical Practice Guideline: Acute Otitis Media | Otitis media aguda |
| AASM, Clinical Practice Guideline for Chronic Insomnia | Insomnio |
| ACC/AHA, Guideline for High Blood Pressure in Adults | Crisis hipertensiva |
| ACCP, Antithrombotic Therapy for VTE Disease | Trombosis venosa profunda |
| ACG, Clinical Guideline for the Diagnosis and Management of GERD | Enfermedad por reflujo gastroesofágico |
| ACG, Clinical Guideline: Management of Dyspepsia | Gastritis |
| ACG, Guideline on Management of Helicobacter pylori Infection | Úlcera péptica |
| ACG, Management of Acute Pancreatitis | Pancreatitis aguda |
| ACOG, Dysmenorrhea and Endometriosis in the Adolescent | Dismenorrea (cólicos menstruales) |
| ACR, Guideline for the Management of Gout | Gota |
| ACR/EULAR, Criterios de clasificación de artritis reumatoide | Artritis reumatoide |
| ADA, Hyperglycemic Crises in Adult Patients with Diabetes | Cetoacidosis diabética |
| ADA, Standards of Care in Diabetes | Diabetes tipo 1, Diabetes tipo 2 |
| ADA, Standards of Care in Diabetes: Hypoglycemia | Hipoglucemia (azúcar baja) |
| AGA, Clinical Practice Update on Diverticulitis | Diverticulitis |
| AHA/ASA, Guidelines for the Early Management of Acute Ischemic Stroke | Ataque cerebrovascular (ACV) |
| APTA, Neck Pain Clinical Practice Guidelines | Cervicalgia (dolor de cuello) |
| ARIA, Allergic Rhinitis and its Impact on Asthma guidelines | Rinitis alérgica |
| ASCRS, Clinical Practice Guidelines for Hemorrhoids | Hemorroides |
| ATA, Guidelines for Hyperthyroidism | Hipertiroidismo |
| ATA, Guidelines for the Treatment of Hypothyroidism | Hipotiroidismo |
| AUA, Management of Lower Urinary Tract Symptoms Attributed to BPH | Hiperplasia prostática benigna |
| Alberta Medical Association, Guideline for the Diagnosis and Management of Croup | Crup (laringotraqueítis) |
| CDC, About Infectious Mononucleosis | Mononucleosis infecciosa |
| CDC, Hand, Foot, and Mouth Disease: Clinical Overview | Enfermedad mano-pie-boca |
| CDC, Scarlet Fever: Clinical Overview | Escarlatina |
| CDC, Sexually Transmitted Infections Treatment Guidelines: Bacterial Vaginosis | Vaginosis bacteriana |
| CDC, Sexually Transmitted Infections Treatment Guidelines: Vulvovaginal Candidiasis | Candidiasis vaginal |
| CDC, Shingles (Herpes Zoster) Clinical Overview | Herpes zóster (culebrilla) |
| EAACI, Guidelines on Food Allergy | Alergia alimentaria |
| EAACI/GA²LEN, Guideline for urticaria | Urticaria |
| EAU, Guidelines on Urolithiasis | Cálculos renales (cólico renal) |
| EAU, Guidelines on Urological Infections | Prostatitis |
| ESC, Guidelines for atrial fibrillation | Arritmia (fibrilación auricular) |
| ESC, Guidelines for chronic coronary syndromes | Angina de pecho |
| ESC, Guidelines for heart failure | Insuficiencia cardíaca |
| ESC, Guidelines for the management of acute coronary syndromes | Infarto agudo de miocardio |
| ESC, Guidelines on acute pulmonary embolism | Tromboembolismo pulmonar |
| ESVS, Clinical Practice Guidelines on Chronic Venous Disease | Várices e insuficiencia venosa |
| EULAR, Recommendations for the management of fibromyalgia | Fibromialgia |
| Fundación Roma, Criterios Roma IV | Síndrome de colon irritable |
| GINA, Global Strategy for Asthma Management | Asma |
| GOLD, Global Strategy for COPD | EPOC (enfermedad pulmonar obstructiva crónica) |
| IDSA, Guideline for Group A Streptococcal Pharyngitis | Amigdalitis bacteriana |
| IDSA, Guidelines for uncomplicated cystitis and pyelonephritis | Infección urinaria (cistitis), Pielonefritis (infección del riñón) |
| IDSA, Guía de práctica clínica de rinosinusitis aguda | Sinusitis aguda |
| IDSA, Practice Guidelines for Skin and Soft Tissue Infections | Celulitis (infección de la piel) |
| INS Colombia, Protocolo de vigilancia de chikungunya | Chikungunya |
| INS Colombia, Protocolo de vigilancia de leptospirosis | Leptospirosis |
| INS Colombia, Protocolo de vigilancia de sarampión y rubéola | Rubéola, Sarampión |
| INS Colombia, Protocolo de vigilancia de tos ferina | Tos ferina |
| International evidence-based guideline for PCOS (2023) | Síndrome de ovario poliquístico |
| MinSalud Colombia, Guía de atención clínica de leishmaniasis | Leishmaniasis cutánea |
| MinSalud Colombia, Guía de atención clínica de malaria | Malaria (paludismo) |
| MinSalud Colombia, Guía de práctica clínica de bronquiolitis | Bronquiolitis |
| MinSalud Colombia, Guía de práctica clínica de complicaciones del embarazo | Sangrado en el embarazo (amenaza de aborto) |
| MinSalud Colombia, Guía de práctica clínica de complicaciones hipertensivas del embarazo | Preeclampsia (alarma en el embarazo) |
| MinSalud Colombia, Guía de práctica clínica de dengue | Dengue |
| MinSalud Colombia, Guía de práctica clínica de dislipidemias | Dislipidemia (colesterol o triglicéridos altos) |
| MinSalud Colombia, Guía de práctica clínica de hipertensión arterial | Hipertensión arterial |
| MinSalud Colombia, Guía de práctica clínica de infecciones de transmisión sexual | Uretritis (infección de transmisión sexual) |
| MinSalud Colombia, Guía de práctica clínica de neumonía adquirida en la comunidad | Neumonía |
| MinSalud Colombia, Infección respiratoria aguda | Resfriado común |
| MinSalud Colombia, Lineamientos del programa de tuberculosis | Tuberculosis pulmonar |
| MinSalud Colombia, Lineamientos para el manejo clínico de COVID-19 | COVID-19 |
| NICE, Cough (acute): antimicrobial prescribing | Bronquitis aguda |
| NICE, Low back pain and sciatica in over 16s | Lumbalgia mecánica |
| NICE, Sore throat (acute): antimicrobial prescribing | Faringitis viral |
| OARSI, Guidelines for the non-surgical management of osteoarthritis | Artrosis |
| OMS, Anemia: nota descriptiva | Anemia por falta de hierro |
| OMS, Calor y salud: nota descriptiva | Golpe de calor |
| OMS, Cefaleas: nota descriptiva | Cefalea tensional, Migraña |
| OMS, En tiempos de estrés, haz lo que importa: guía ilustrada | Estrés o trastorno de adaptación (tamizaje) |
| OMS, Geohelmintiasis: nota descriptiva | Parasitosis intestinal |
| OMS, Guía de intervención mhGAP | Ansiedad generalizada (tamizaje), Crisis de pánico (tamizaje), Depresión (tamizaje) |
| OMS, Inocuidad de los alimentos: nota descriptiva | Intoxicación alimentaria |
| OMS, Nota descriptiva Enfermedad por el virus de Zika | Zika |
| OMS, Nota descriptiva Epilepsia | Epilepsia |
| OMS, Nota descriptiva Escabiosis | Escabiosis (sarna) |
| OMS, Nota descriptiva Fiebre amarilla | Fiebre amarilla |
| OMS, Nota descriptiva Fiebre tifoidea | Fiebre tifoidea |
| OMS, Nota descriptiva Gripe estacional | Gripe (influenza) |
| OMS, Nota descriptiva Hepatitis A | Hepatitis A |
| OMS, Nota descriptiva Meningitis | Meningitis |
| OMS, Parotiditis: documento de posición | Parotiditis (paperas) |
| OMS, Tratamiento de la diarrea | Gastroenteritis aguda |
| OMS, Varicela y herpes zóster: documento de posición | Varicela |
| OMS/UNICEF, Atención Integrada a las Enfermedades Prevalentes de la Infancia (AIEPI) | Deshidratación infantil |
| Reglas de Ottawa para tobillo y rodilla | Esguince (torcedura) |
| Tokyo Guidelines 2018, Acute cholecystitis | Colecistitis (inflamación de la vesícula) |
| WAO, Anaphylaxis Guidance | Anafilaxia (reacción alérgica grave) |
| WSES, Jerusalem guidelines for acute appendicitis | Apendicitis aguda |
| World Gastroenterology Organisation, Guía de estreñimiento | Estreñimiento funcional |

## Cómo se definieron los pesos

- Los síntomas de cada enfermedad y su papel (cardinal o de apoyo) salen de la fuente citada.
- El **MB** (peso si el síntoma está presente) va de 0.05 a 0.85: los síntomas cardinales o casi específicos llevan 0.6–0.85; los de apoyo, 0.1–0.4.
- El **MD** (peso si el síntoma está ausente) solo es alto para los síntomas sin los cuales la enfermedad es poco probable (por ejemplo, sin fiebre el dengue baja); para el resto es 0 o cercano a 0.
- La **prevalencia** (prior) refleja la frecuencia en atención primaria en Colombia: alta 0.10, media 0.05, baja 0.02.
- Los pesos se calibraron con el banco de casos (`casos/validar.pl`).

> Los pesos los define el equipo a partir de estas fuentes; son estimaciones del modelo, no probabilidades clínicas. Se recomienda que un profesional de la salud revise la base antes de cualquier uso fuera del aula.
