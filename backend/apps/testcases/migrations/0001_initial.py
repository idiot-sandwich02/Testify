# Generated starter migration for Testify.
from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='TestCase',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=255)),
                ('requirement_text', models.TextField(blank=True)),
                ('test_type', models.CharField(choices=[('DV', 'Defect Validation'), ('NFT', 'New Feature Testing'), ('Regression', 'Regression')], max_length=20)),
                ('framework', models.CharField(choices=[('Smoke', 'Smoke'), ('MAT', 'MAT'), ('AT', 'AT')], max_length=20)),
                ('preconditions', models.TextField(blank=True)),
                ('steps', models.JSONField(blank=True, default=list)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('owner', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='test_cases', to=settings.AUTH_USER_MODEL)),
            ],
            options={'ordering': ['-created_at']},
        ),
    ]
