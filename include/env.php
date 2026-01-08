<?php
/**
 * Environment configuration (server-side).
 *
 * Configure via real environment variables (recommended), e.g.:
 *   PUBLIC_SEARCH_API_URL="https://api.portal.therapyappointment.com/n/public/findYourTherapist/"
 */
function env_or_default(string $key, string $default): string {
	$value = getenv($key);
	if ($value === false) {
		return $default;
	}
	$value = trim($value);
	return $value === '' ? $default : $value;
}

function ensure_trailing_slash(string $url): string {
	return rtrim($url, '/') . '/';
}

$PUBLIC_SEARCH_API_URL = ensure_trailing_slash(
	env_or_default('PUBLIC_SEARCH_API_URL', 'https://api.portal.therapyappointment.com/n/public/findYourTherapist/')
);

