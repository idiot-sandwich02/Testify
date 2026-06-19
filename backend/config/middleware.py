import traceback

from django.db import OperationalError, ProgrammingError
from django.http import JsonResponse


class JsonApiExceptionMiddleware:
    """Return JSON errors for /api/* routes instead of Django HTML debug pages.

    This keeps the frontend login/register modals readable if the backend has a
    database or startup issue. The detailed traceback is still printed in the
    backend container logs.
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_exception(self, request, exception):
        if not request.path.startswith('/api/'):
            return None

        traceback.print_exc()

        if isinstance(exception, (OperationalError, ProgrammingError)):
            message = (
                'Database error. Stop Docker and start it again with: '
                'docker compose down && docker compose up --build. '
                'If the problem continues, delete backend/db.sqlite3 and start Docker again.'
            )
        else:
            message = 'Backend error. Check the backend Docker logs for details.'

        return JsonResponse(
            {
                'detail': message,
                'error_type': exception.__class__.__name__,
            },
            status=500,
        )
