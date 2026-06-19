from django.contrib import admin

from .models import Report


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ("id", "store", "reason", "status", "reporter", "created_at")
    list_filter = ("status", "reason")
    search_fields = ("store__name", "detail")
    actions = ["mark_reviewed", "mark_action_taken", "dismiss"]

    @admin.action(description="Ko'rib chiqilgan deb belgilash")
    def mark_reviewed(self, request, queryset):
        queryset.update(status=Report.Status.REVIEWED)

    @admin.action(description="Chora ko'rilgan deb belgilash")
    def mark_action_taken(self, request, queryset):
        queryset.update(status=Report.Status.ACTION_TAKEN)

    @admin.action(description="Rad etish")
    def dismiss(self, request, queryset):
        queryset.update(status=Report.Status.DISMISSED)
