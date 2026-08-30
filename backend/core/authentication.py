from rest_framework.authentication import SessionAuthentication


class CsrfSessionAuthentication(SessionAuthentication):
    """Session authentication that enforces CSRF for every unsafe request.

    DRF's stock SessionAuthentication skips the CSRF check for unauthenticated
    requests; guests own carts here, so the check must always run.
    """

    def authenticate(self, request):
        result = super().authenticate(request)
        if result is None and request.method not in ("GET", "HEAD", "OPTIONS", "TRACE"):
            self.enforce_csrf(request)
        return result
