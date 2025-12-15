// docs: https://vitejs.dev/guide/env-and-mode.html
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export async function login(email, password) {
  const payload = {
    email: email,
    password: password,
  };

  const requestOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  };

  const response = await fetch(`${BACKEND_URL}/tokens`, requestOptions);

  // docs: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/201
  if (response.status === 201) {
    const data = await response.json();
    return data; // includes token and user_id
  } else {
    // Try to parse the backend error message
    const data = await response.json().catch(() => ({}));
    const msg = data.message || `Received status ${response.status} when logging in. Expected 201`;
    throw new Error(msg);
  }
}


export async function signup(first_name, last_name, username, dob, email, password) {
  const payload = {
    first_name: first_name,
    last_name: last_name,
    username: username,
    dob: dob,
    email: email,
    password: password,
  };

  const response = await fetch(`${BACKEND_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  // docs: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/201
  if (response.status === 201) {
    // Successfully created
    return;
  } else {
    // Parse backend error message
    const data = await response.json().catch(() => ({}));
    const err = new Error(`Received status ${response.status} when signing up. Expected 201`);
    err.responseJson = data
    throw err;
  }
}
