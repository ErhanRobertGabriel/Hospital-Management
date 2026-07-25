from rest_framework import serializers
from .models import Sectie, Pat

class SectieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sectie
        fields = '__all__'

class PatSerializer(serializers.ModelSerializer):
    sectie_nume = serializers.SerializerMethodField()

    class Meta:
        model = Pat
        fields = '__all__'

    def get_sectie_nume(self, obj):
        return obj.sectie.nume