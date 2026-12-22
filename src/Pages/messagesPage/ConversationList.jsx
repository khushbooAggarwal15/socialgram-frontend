import { useEffect, useState } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchFriends } from "api";
import UserImage from "components/UserImage";
import UserName from "components/UserName";
import { showNotice } from "state";
import { timeAgo } from "utils/timeAgo";

const Row = ({ user, text, isUnread, isSelected }) => (
  <ButtonBase
    component={Link}
    to={`/messages/${user._id}`}
    aria-current={isSelected ? "page" : undefined}
    sx={{
      display: "flex",
      justifyContent: "flex-start",
      gap: 1.5,
      width: "100%",
      px: 2.5,
      py: 1,
      textAlign: "left",
      bgcolor: isSelected ? "action.selected" : undefined,
      "&:hover": { bgcolor: "action.hover" },
    }}
  >
    <UserImage image={user.picturePath} size={52} />
    <Box minWidth={0} flexGrow={1}>
      <UserName user={user} fontWeight={isUnread ? 700 : 400} />
      <Typography
        noWrap
        variant="body2"
        fontWeight={isUnread ? 700 : 400}
        color={isUnread ? "text.primary" : "text.secondary"}
      >
        {text}
      </Typography>
    </Box>
    {isUnread && (
      <Box
        role="img"
        aria-label="Unread"
        width={8}
        height={8}
        borderRadius="50%"
        bgcolor="primary.main"
        flexShrink={0}
      />
    )}
  </ButtonBase>
);

/** Chats, latest first, then the friends without one. */
const ConversationList = ({ selectedId }) => {
  const [friends, setFriends] = useState(null);
  const dispatch = useDispatch();
  const ownId = useSelector((state) => state.user?._id);
  const conversations = useSelector((state) => state.conversations);

  useEffect(() => {
    let isCurrent = true;
    fetchFriends(ownId)
      .then((data) => isCurrent && setFriends(data))
      .catch(
        (err) => isCurrent && dispatch(showNotice({ message: err.message }))
      );
    return () => {
      isCurrent = false;
    };
  }, [ownId, dispatch]);

  const known = new Set(conversations.map(({ user }) => user._id));
  const others = friends?.filter((friend) => !known.has(friend._id)) ?? [];

  return (
    <Box component="nav" aria-label="Chats" py={2.5}>
      <Typography component="h1" fontSize={20} fontWeight={700} px={2.5} mb={1.5}>
        Messages
      </Typography>
      {conversations.map(({ user, lastMessage, unreadCount }) => (
        <Row
          key={user._id}
          user={user}
          text={`${lastMessage.from === ownId ? "You: " : ""}${
            lastMessage.text
          } • ${timeAgo(lastMessage.createdAt)}`}
          isUnread={unreadCount > 0}
          isSelected={user._id === selectedId}
        />
      ))}
      {others.length > 0 && (
        <Typography fontWeight={600} color="text.secondary" px={2.5} pt={2} pb={1}>
          Start a chat
        </Typography>
      )}
      {others.map((friend) => (
        <Row
          key={friend._id}
          user={friend}
          text="Say hello"
          isSelected={friend._id === selectedId}
        />
      ))}
      {friends?.length === 0 && conversations.length === 0 && (
        <Typography color="text.secondary" px={2.5} py={2}>
          Add friends to start chatting with them.
        </Typography>
      )}
    </Box>
  );
};

export default ConversationList;
