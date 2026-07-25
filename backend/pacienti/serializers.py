from rest_framework import serializers
from .models import Pacient, Internare, IstoricModificari


class PacientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pacient
        fields = '__all__'


class InternareSerializer(serializers.ModelSerializer):
    pacient_nume = serializers.SerializerMethodField()
    pacient_sex = serializers.SerializerMethodField()
    sectie_nume = serializers.SerializerMethodField()
    pat_numar = serializers.SerializerMethodField()

    class Meta:
        model = Internare
        fields = '__all__'

    def get_pacient_nume(self, obj):
        return f"{obj.pacient.nume} {obj.pacient.prenume}"

    def get_pacient_sex(self, obj):
        return obj.pacient.sex

    def get_sectie_nume(self, obj):
        return obj.sectie.nume

    def get_pat_numar(self, obj):
        return obj.pat.numar

    def validate(self, data):
        pat = data.get('pat')
        pacient = data.get('pacient')
        internare_id = self.instance.id if self.instance else None

        internare_activa_pat = Internare.objects.filter(
            pat=pat,
            status='activa'
        ).exclude(id=internare_id).exists()

        if internare_activa_pat:
            raise serializers.ValidationError(
                {"pat": "Acest pat este deja ocupat de o internare activa."}
            )

        internare_activa_pacient = Internare.objects.filter(
            pacient=pacient,
            status='activa'
        ).exclude(id=internare_id).exists()

        if internare_activa_pacient:
            raise serializers.ValidationError(
                {"pacient": "Acest pacient are deja o internare activa."}
            )

        return data

class IstoricModificariSerializer(serializers.ModelSerializer):
    utilizator_nume = serializers.SerializerMethodField()

    class Meta:
        model = IstoricModificari
        fields = '__all__'

    def get_utilizator_nume(self, obj):
        if obj.utilizator:
            return obj.utilizator.username
        return 'Sistem'