from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
from groq import Groq
from pacienti.models import Pacient, Internare
import json


class TriajUrgenteView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        simptome = request.data.get('simptome', '')
        sectii = request.data.get('sectii', [])

        if not simptome:
            return Response({'error': 'Simptomele sunt obligatorii.'}, status=400)

        try:
            client = Groq(api_key=settings.GROQ_API_KEY)

            prompt = f"""Ești un sistem medical de triaj. Analizează simptomele și recomandă secția potrivită.

Secțiile disponibile în spital: {', '.join(sectii)}

Simptomele pacientului: {simptome}

Răspunde DOAR cu un JSON valid, fără text suplimentar, în acest format exact:
{{
    "sectie": "numele sectiei din lista disponibila",
    "prioritate": "Urgent" sau "Normal" sau "Poate astepta",
    "diagnostic": "diagnostic preliminar scurt",
    "explicatie": "explicatie scurta de 1-2 propozitii"
}}"""

            completion = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                max_tokens=300,
            )

            raspuns = completion.choices[0].message.content.strip()
            rezultat = json.loads(raspuns)
            return Response(rezultat)

        except json.JSONDecodeError:
            return Response({'error': 'Eroare la procesarea raspunsului AI.'}, status=500)
        except Exception as e:
            return Response({'error': str(e)}, status=500)


class CautareInteligentaView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        descriere = request.data.get('descriere', '')

        if not descriere:
            return Response({'error': 'Descrierea este obligatorie.'}, status=400)

        try:

            pacienti = Pacient.objects.all()
            internari = Internare.objects.filter(status='activa').select_related('pacient', 'sectie', 'pat')

            from datetime import date
            pacienti_data = []
            for p in pacienti:
                varsta = (date.today() - p.data_nasterii).days // 365
                internare_activa = internari.filter(pacient=p).first()
                pacienti_data.append({
                    'id': p.id,
                    'nume': f"{p.nume} {p.prenume}",
                    'varsta': varsta,
                    'sex': 'Masculin' if p.sex == 'M' else 'Feminin',
                    'internat': internare_activa is not None,
                    'sectie': internare_activa.sectie.nume if internare_activa else None,
                    'diagnostic': internare_activa.diagnostic if internare_activa else None,
                    'zile_internare': (date.today() - internare_activa.data_internare.date()).days if internare_activa else None,
                })

            client = Groq(api_key=settings.GROQ_API_KEY)

            prompt = f"""Ești un sistem de căutare pentru o aplicație medicală. 
Ai la dispoziție o listă de pacienți cu datele lor.
Pe baza descrierii furnizate, identifică pacienții care se potrivesc cel mai bine.

Descriere căutare: {descriere}

Lista pacienților (format JSON):
{json.dumps(pacienti_data, ensure_ascii=False)}

Returnează DOAR un JSON valid, fără text suplimentar, în acest format exact:
{{
    "pacienti_gasiti": [id1, id2, ...],
    "explicatie": "explicatie scurta de ce au fost selectati acesti pacienti, folosind numele lor"
}}

Dacă nu se găsesc pacienți potriviți, returnează o listă goală."""

            completion = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1,
                max_tokens=500,
            )

            raspuns = completion.choices[0].message.content.strip()
            rezultat = json.loads(raspuns)

            ids_gasiti = rezultat.get('pacienti_gasiti', [])
            explicatie = rezultat.get('explicatie', '')

            pacienti_gasiti = []
            for p in pacienti:
                if p.id in ids_gasiti:
                    varsta = (date.today() - p.data_nasterii).days // 365
                    internare_activa = internari.filter(pacient=p).first()
                    pacienti_gasiti.append({
                        'id': p.id,
                        'nume': p.nume,
                        'prenume': p.prenume,
                        'CNP': p.CNP,
                        'varsta': varsta,
                        'sex': 'Masculin' if p.sex == 'M' else 'Feminin',
                        'telefon': p.telefon,
                        'internat': internare_activa is not None,
                        'sectie': internare_activa.sectie.nume if internare_activa else None,
                        'diagnostic': internare_activa.diagnostic if internare_activa else None,
                    })

            return Response({
                'pacienti': pacienti_gasiti,
                'explicatie': explicatie
            })

        except json.JSONDecodeError:
            return Response({'error': 'Eroare la procesarea răspunsului AI.'}, status=500)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response({'error': str(e)}, status=500)

class RezumatMedicalView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        pacient_id = request.data.get('pacient_id', '')

        if not pacient_id:
            return Response({'error': 'ID-ul pacientului este obligatoriu.'}, status=400)

        try:
            from datetime import date
            pacient = Pacient.objects.get(id=pacient_id)
            internari = Internare.objects.filter(pacient=pacient).select_related('sectie', 'pat').order_by('data_internare')

            varsta = (date.today() - pacient.data_nasterii).days // 365

            internari_data = []
            for i in internari:
                internari_data.append({
                    'sectie': i.sectie.nume,
                    'data_internare': i.data_internare.strftime('%d.%m.%Y'),
                    'data_externare': i.data_externare.strftime('%d.%m.%Y') if i.data_externare else 'în curs',
                    'diagnostic': i.diagnostic or 'nespecificat',
                    'observatii': i.observatii or 'fără observații',
                    'status': 'activă' if i.status == 'activa' else 'externată',
                })

            client = Groq(api_key=settings.GROQ_API_KEY)

            prompt = f"""Ești un asistent medical. Generează un rezumat medical concis și profesional pentru următorul pacient.

Date pacient:
- Nume: {pacient.nume} {pacient.prenume}
- Vârstă: {varsta} ani
- Sex: {'Masculin' if pacient.sex == 'M' else 'Feminin'}

Istoric internări:
{json.dumps(internari_data, ensure_ascii=False, indent=2)}

Generează un rezumat medical în limba română de 3-5 propoziții care să includă:
- Date demografice relevante
- Istoricul internărilor și diagnosticele principale
- Starea actuală
- Orice observații relevante

Răspunde DOAR cu textul rezumatului, fără titlu sau formatare suplimentară."""

            completion = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                max_tokens=400,
            )

            rezumat = completion.choices[0].message.content.strip()
            return Response({'rezumat': rezumat})

        except Pacient.DoesNotExist:
            return Response({'error': 'Pacientul nu a fost găsit.'}, status=404)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response({'error': str(e)}, status=500)