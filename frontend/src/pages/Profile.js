import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { socket } from "../socket";
import { Dropdown, DropdownButton, ButtonGroup } from "react-bootstrap";
import API_BASE_URL from "../config";
import { Button, Image } from "react-bootstrap";
import ProfilePicUploader from "./ProfilePicUploader";

function Profile() {
  const { username } = useParams();
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [tweets, setTweets] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["userTweets", username],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/tweets/user/${username}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch tweets");
      return res.json();
    },
    staleTime: 30 * 1000,
    cacheTime: 5 * 60 * 1000,
  });

  const {
    data: currentUserData,
    isLoading: userLoading,
    isError: userError,
  } = useQuery({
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

  const currentUser = currentUserData?.user || null;

  const { data: followersData, isLoading: followersLoading } = useQuery({
    queryKey: ["followers", username],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/${username}/followers`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch followers");
      return res.json();
    },
  });

  const { data: followingData, isLoading: followingLoading } = useQuery({
    queryKey: ["following", username],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/${username}/following`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch following");
      return res.json();
    },
  });

  useEffect(() => {
    if (data?.tweets) setTweets(data.tweets);
  }, [data]);

  useEffect(() => {
    if (!currentUser || currentUser.username === username) return;

    const fetchFollowStatus = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/follow/status/${username}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) setIsFollowing(data.isFollowing);
      } catch (err) {
        console.error(err);
      }
    };

    fetchFollowStatus();
  }, [currentUser, username]);

  useEffect(() => {
    if (!currentUser?._id) return;

    socket.on("tweetLiked", ({ tweetId, likesCount }) => {
      setTweets((prev) =>
        prev.map((t) =>
          t._id === tweetId
            ? { ...t, likesCount, likes: [...t.likes, currentUser._id] }
            : t
        )
      );
    });

    socket.on("tweetUnliked", ({ tweetId, likesCount }) => {
      setTweets((prev) =>
        prev.map((t) =>
          t._id === tweetId
            ? {
                ...t,
                likesCount,
                likes: t.likes.filter((id) => id !== currentUser._id),
              }
            : t
        )
      );
    });

    return () => {
      socket.off("tweetLiked");
      socket.off("tweetUnliked");
    };
  }, [currentUser?._id]);

  const handleFollowToggle = async () => {
    if (!currentUser) return;

    try {
      const endpoint = isFollowing
        ? `${API_BASE_URL}/follow/unfollow/${username}`
        : `${API_BASE_URL}/follow/${username}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (data.success) setIsFollowing(!isFollowing);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async (tweet) => {
    try {
      const isLiked = tweet.likes.includes(currentUser._id);
      const endpoint = isLiked
        ? `${API_BASE_URL}/tweets/${tweet._id}/unlike`
        : `${API_BASE_URL}/tweets/${tweet._id}/like`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (res.ok) {
        setTweets((prev) =>
          prev.map((t) =>
            t._id === tweet._id
              ? {
                  ...t,
                  likesCount: data.likesCount,
                  likes: isLiked
                    ? t.likes.filter((id) => id !== currentUser._id)
                    : [...t.likes, currentUser._id],
                }
              : t
          )
        );
      } else {
        console.error(data.message || "Failed to update like");
      }
    } catch (err) {
      console.error("Error liking/unliking tweet:", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");

    queryClient.clear();

    navigate("/");
  };

  if (isLoading || userLoading || followersLoading || followingLoading)
    return <p>Loading profile...</p>;
  if (isError) return <p>Error loading tweets: {error.message}</p>;
  if (userError) return <p>Error loading user: {userError.message}</p>;

  return (
    <div className="container mt-4">
      <div
        className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 p-3 border rounded bg-light shadow-sm"
        style={{ gap: "1rem" }}
      >
        <div className="text-center text-md-start">
          <Image
            src={
              currentUser?.username === username && currentUser?.profilePic
                ? `${API_BASE_URL}${currentUser.profilePic}`
                : data?.user?.profilePic
                ? `${API_BASE_URL}${data.user.profilePic}`
                : `https://ui-avatars.com/api/?name=${username}&background=random`
            }
            roundedCircle
            style={{
              width: "100px",
              height: "100px",
              objectFit: "cover",
              border: "3px solid #dee2e6",
            }}
          />
        </div>

        <div className="text-center text-md-start flex-grow-1">
          <h3 className="fw-bold mb-1">{username}</h3>

          {currentUser?.username === username && (
            <Button
              variant="outline-primary"
              size="sm"
              onClick={() => setShowModal(true)}
              className="mt-2"
            >
              Change Picture
            </Button>
          )}
        </div>
        <div className="d-flex align-items-center justify-content-center gap-2 flex-wrap">
          <DropdownButton
            as={ButtonGroup}
            variant="secondary"
            id="followers-dropdown"
            title={`Followers (${followersData?.followers?.length || 0})`}
          >
            {followersData?.followers?.length ? (
              followersData.followers.map((name) => (
                <Dropdown.Item
                  key={name}
                  onClick={() => navigate(`/profile/${name}`)}
                >
                  {name}
                </Dropdown.Item>
              ))
            ) : (
              <Dropdown.Item>No followers yet</Dropdown.Item>
            )}
          </DropdownButton>

          <DropdownButton
            as={ButtonGroup}
            variant="secondary"
            id="following-dropdown"
            title={`Following (${followingData?.following?.length || 0})`}
          >
            {followingData?.following?.length ? (
              followingData.following.map((name) => (
                <Dropdown.Item
                  key={name}
                  onClick={() => navigate(`/profile/${name}`)}
                >
                  {name}
                </Dropdown.Item>
              ))
            ) : (
              <Dropdown.Item>Not following anyone</Dropdown.Item>
            )}
          </DropdownButton>

          {currentUser?.username === username && (
            <Button
              variant="outline-secondary"
              onClick={handleLogout}
              className="ms-2"
            >
              Logout
            </Button>
          )}

          {currentUser?.username !== username && (
            <Button
              className="ms-2"
              variant={isFollowing ? "outline-danger" : "primary"}
              onClick={handleFollowToggle}
              style={{ minWidth: "100px" }}
            >
              {isFollowing ? "Unfollow" : "Follow"}
            </Button>
          )}
        </div>
      </div>

      {tweets.length === 0 && <p>No tweets yet.</p>}

      {tweets.map((tweet) => (
        <div
          key={tweet._id}
          className="p-3 mb-3 border rounded shadow-sm bg-light"
        >
          {tweet.userID && (
            <h5
              className="text-primary"
              style={{ cursor: "pointer" }}
              onClick={() => navigate(`/profile/${tweet.userID.username}`)}
            >
              {tweet.userID.username}
            </h5>
          )}
          <p className="mb-1">{tweet.content}</p>
          <small className="text-muted">
            {new Date(tweet.createdAt).toLocaleString()}
          </small>
          <div>
            <button
              className={`btn btn-sm mt-2 ${
                tweet.likes?.includes(currentUser._id)
                  ? "btn-primary"
                  : "btn-outline-primary"
              }`}
              onClick={() => handleLike(tweet)}
            >
              {tweet.likesCount || 0} Like
            </button>
          </div>
        </div>
      ))}
      <ProfilePicUploader
        show={showModal}
        onClose={() => setShowModal(false)}
        currentUser={currentUser}
        onUpload={(newPicPath) => {
          if (currentUser) {
            currentUser.profilePic = newPicPath;
          }
        }}
      />
    </div>
  );
}

export default Profile;
