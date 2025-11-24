import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import API_BASE_URL from "../config";

function useQueryParams() {
  return new URLSearchParams(useLocation().search);
}

function SearchResults() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const queryParams = useQueryParams();
  const q = queryParams.get("q");

  const { data, isLoading } = useQuery({
    queryKey: ["search", q],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/search?q=${q}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: !!q
  });

  if (isLoading) return <p>Loading results...</p>;

  return (
    <div className="container mt-4">
      <h3>Search results for "{q}"</h3>
      
      <h5 className="mt-3">Users:</h5>
      {data?.users.length === 0 ? <p>No users found</p> :
        data.users.map(u => (
          <p key={u._id} style={{ cursor: "pointer" }}
             onClick={() => navigate(`/profile/${u.username}`)}>{u.username}</p>
        ))
      }

      <h5 className="mt-3">Tweets:</h5>
      {data?.tweets.length === 0 ? <p>No tweets found</p> :
        data.tweets.map(t => (
          <div key={t._id} className="p-2 mb-2 border rounded">
            <strong onClick={() => navigate(`/profile/${t.userID.username}`)} 
                    style={{ cursor: "pointer" }}>{t.userID.username}</strong>: {t.content}
          </div>
        ))
      }
    </div>
  );
}

export default SearchResults;
