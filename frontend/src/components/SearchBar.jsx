import { useState } from "react";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  function handleInputChange(e) {
    const text = e.target.value;
    setQuery(text);

    if (text === "") {
      setResults([]);
      return;
    }

    fetch("http://localhost:3000/search?query=" + text)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.users) {
          setResults(data.users);
        } else {
          setResults([]);
        }
      })
      .catch((err) => {
        console.log("error", err);
        setResults([]);
      });
  }

  return (
    <div className="relative w-full">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          className="block w-full pl-10 pr-3 py-2.5 border-2 border-gray-200 rounded-full leading-5 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-300 transition-all"
          placeholder="Search users..."
          value={query}
          onChange={handleInputChange}
        />
      </div>

      {results.length > 0 && (
        <div className="absolute mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200 max-h-96 overflow-y-auto z-50">
          {results.map((user) => (
            <a 
              key={user._id} 
              href={`/profile/${user.username}`}
              className="block hover:bg-gray-50 transition-colors"
            >
              <div className="px-4 py-3 border-b border-gray-100 last:border-b-0 flex items-center gap-3">
                <img
                  src={user.profile_picture || "https://st3.depositphotos.com/6672868/13701/v/450/depositphotos_137014128-stock-illustration-user-profile-icon.jpg"}
                  alt={user.username}
                  className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900">
                    {user.first_name} {user.last_name}
                  </div>
                  <div className="text-sm text-gray-600">@{user.username}</div>
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
