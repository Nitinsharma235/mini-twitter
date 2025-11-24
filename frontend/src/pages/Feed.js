import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { socket } from "../socket";
import SearchBar from "./SearchBar";
import API_BASE_URL from "../config";
import { Card, Button } from "react-bootstrap";
import { Image, OverlayTrigger, Tooltip } from "react-bootstrap";

function Feed() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("token");
  const [tweetContent, setTweetContent] = useState("");

  const { data: currentUserData, isLoading: userLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch user");
      return res.json();
    },
    staleTime: 60 * 1000,
  });
  const currentUser = currentUserData?.user;

  const { data: feedData, isLoading: feedLoading } = useQuery({
    queryKey: ["feed"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/tweets/feed`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch feed");
      return res.json();
    },
    enabled: !!currentUser,
    staleTime: 30 * 1000,
    cacheTime: 5 * 60 * 1000,
  });

  const tweets = feedData?.tweets || [];

  const postTweetMutation = useMutation({
    mutationFn: async (content) => {
      const res = await fetch(`${API_BASE_URL}/tweets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error("Failed to post tweet");
      return res.json();
    },
    onSuccess: (data) => {
      setTweetContent("");
      queryClient.setQueryData(["feed"], (old) => {
        if (!old) return { tweets: [data.tweet] };

        const exists = old.tweets.find((t) => t._id === data.tweet._id);
        if (exists) return old;

        return { ...old, tweets: [data.tweet, ...old.tweets] };
      });
    },
  });

  const likeMutation = useMutation({
    mutationFn: async ({ tweetId, liked }) => {
      const endpoint = liked
        ? `${API_BASE_URL}/tweets/${tweetId}/unlike`
        : `${API_BASE_URL}/tweets/${tweetId}/like`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to update like");
      return res.json();
    },
    onMutate: ({ tweetId, liked }) => {
      queryClient.setQueryData(["feed"], (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          tweets: oldData.tweets.map((t) =>
            t._id === tweetId
              ? {
                  ...t,
                  likesCount: liked ? t.likesCount - 1 : t.likesCount + 1,
                  likes: liked
                    ? t.likes.filter((id) => id !== currentUser._id)
                    : [...t.likes, currentUser._id],
                }
              : t
          ),
        };
      });
    },
    onError: (err, variables, context) => {
      console.error("Like/unlike failed", err);
    },
  });

  const handleLikeToggle = (tweet) => {
    if (!currentUser) return;
    const liked = tweet.likes?.includes(currentUser._id);
    likeMutation.mutate({ tweetId: tweet._id, liked });
  };

  useEffect(() => {
    socket.on("newTweet", (tweet) => {
      queryClient.setQueryData(["feed"], (oldData) => {
        if (!oldData) return { tweets: [tweet] };

        const exists = oldData.tweets.find((t) => t._id === tweet._id);
        if (exists) return oldData;

        return { ...oldData, tweets: [tweet, ...oldData.tweets] };
      });
    });

    socket.on("tweetLiked", ({ tweetId, likesCount }) => {
      queryClient.setQueryData(["feed"], (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          tweets: oldData.tweets.map((t) =>
            t._id === tweetId ? { ...t, likesCount } : t
          ),
        };
      });
    });

    socket.on("tweetUnliked", ({ tweetId, likesCount }) => {
      queryClient.setQueryData(["feed"], (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          tweets: oldData.tweets.map((t) =>
            t._id === tweetId ? { ...t, likesCount } : t
          ),
        };
      });
    });

    return () => {
      socket.off("newTweet");
      socket.off("tweetLiked");
      socket.off("tweetUnliked");
    };
  }, [queryClient]);

  if (userLoading || feedLoading) return <p>Loading feed...</p>;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Feed</h2>

        {currentUser && (
          <OverlayTrigger
            placement="bottom"
            overlay={<Tooltip>Go to my profile</Tooltip>}
          >
            <Image
              src={
                currentUser?.profilePic
                  ? `${API_BASE_URL}${currentUser.profilePic}`
                  : `https://ui-avatars.com/api/?name=${currentUser.username}&background=random`
              }
              alt="profile"
              roundedCircle
              className="border border-2"
              style={{
                width: "50px",
                height: "50px",
                cursor: "pointer",
                objectFit: "cover",
              }}
              onClick={() => navigate(`/profile/${currentUser.username}`)}
            />
          </OverlayTrigger>
        )}
      </div>
      <SearchBar />
      <div className="mb-4">
        <textarea
          className="form-control mb-2"
          rows="3"
          placeholder="Write here"
          value={tweetContent}
          onChange={(e) => setTweetContent(e.target.value)}
        />
        <button
          className="btn btn-success"
          onClick={() => postTweetMutation.mutate(tweetContent)}
          disabled={postTweetMutation.isLoading || !tweetContent.trim()}
        >
          {postTweetMutation.isLoading ? "Posting..." : "Tweet"}
        </button>
      </div>

      {tweets.length === 0 && <p>No tweets yet.</p>}

      {tweets.map((tweet) => {
        const liked = tweet.likes?.includes(currentUser._id);
        return (
          <Card key={tweet._id} className="mb-3 shadow-sm rounded-3">
            <Card.Body>
              {tweet.userID && (
                <Card.Title
                  style={{ cursor: "pointer", color: "#007bff" }}
                  onClick={() => navigate(`/profile/${tweet.userID.username}`)}
                >
                  @{tweet.userID.username}
                </Card.Title>
              )}
              <Card.Text>{tweet.content}</Card.Text>
              <small className="text-muted">
                {new Date(tweet.createdAt).toLocaleString()}
              </small>
              <div className="mt-2">
                <Button
                  variant={liked ? "primary" : "outline-primary"}
                  size="sm"
                  onClick={() => handleLikeToggle(tweet)}
                >
                  Like ({tweet.likesCount || 0})
                </Button>
              </div>
            </Card.Body>
          </Card>
        );
      })}
    </div>
  );
}

export default Feed;
