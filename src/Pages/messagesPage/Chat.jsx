import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowBack } from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputBase,
  Typography,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchMessages, fetchUser, markRead, sendMessage } from "api";
import { listen, sendTyping } from "api/realtime";
import UserRow from "components/UserRow";
import { showNotice } from "state";

const MAX_MESSAGE_LENGTH = 1000;
const TYPING_EVERY_MS = 2000;
const TYPING_SHOWN_MS = 3500;

/** Adds messages in order, leaving out those already there. */
const merge = (current, added) => {
  const byId = new Map([...current, ...added].map((item) => [item._id, item]));
  return [...byId.values()].sort((a, b) => (a._id < b._id ? -1 : 1));
};

const formatDay = (date) =>
  new Date(date).toLocaleDateString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
const formatTime = (date) =>
  new Date(date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

const Bubble = ({ message, isOwn }) => (
  <Box
    alignSelf={isOwn ? "flex-end" : "flex-start"}
    maxWidth="75%"
    px={1.75}
    py={1}
    borderRadius="20px"
    bgcolor={isOwn ? "primary.main" : "action.selected"}
    color={isOwn ? "primary.contrastText" : "text.primary"}
  >
    <Typography
      component="span"
      sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
    >
      {message.text}
    </Typography>
    <Typography component="span" fontSize={10} ml={1} sx={{ opacity: 0.75 }}>
      {formatTime(message.createdAt)}
    </Typography>
  </Box>
);

const Chat = ({ userId }) => {
  const [friend, setFriend] = useState(null);
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const list = useRef(null);
  const typingTimer = useRef(null);
  const lastTypingSent = useRef(0);
  const dispatch = useDispatch();
  const ownId = useSelector((state) => state.user?._id);
  const isFriend = useSelector((state) =>
    Boolean(state.user?.friends?.includes(userId))
  );
  const lastId = messages[messages.length - 1]?._id;
  const lastOwn = [...messages].reverse().find(({ from }) => from === ownId);

  const showError = useCallback(
    (err) => dispatch(showNotice({ message: err.message })),
    [dispatch]
  );

  useEffect(() => {
    let isCurrent = true;
    const load = () =>
      fetchMessages(userId)
        .then((page) => {
          if (!isCurrent) return;
          setMessages((current) => {
            // Keep older pages that were loaded before a reconnection.
            if (current.length === 0) setHasMore(page.hasMore);
            return merge(current, page.messages);
          });
        })
        .catch((err) => isCurrent && showError(err))
        .finally(() => isCurrent && setIsLoading(false));

    fetchUser(userId)
      .then((user) => isCurrent && setFriend(user))
      .catch((err) => isCurrent && showError(err));
    load();

    const undo = [
      // Something may have been missed while there was no connection.
      listen("connect", load),
      listen("message", (message) => {
        if (message.from !== userId && message.to !== userId) return;
        setMessages((current) => merge(current, [message]));
        if (message.from === userId) setIsTyping(false);
      }),
      listen("read", ({ reader, readAt }) => {
        if (reader !== userId) return;
        setMessages((current) =>
          current.map((item) =>
            item.to === userId && !item.readAt ? { ...item, readAt } : item
          )
        );
      }),
      listen("typing", ({ from }) => {
        if (from !== userId) return;
        setIsTyping(true);
        clearTimeout(typingTimer.current);
        typingTimer.current = setTimeout(
          () => setIsTyping(false),
          TYPING_SHOWN_MS
        );
      }),
    ];
    return () => {
      isCurrent = false;
      clearTimeout(typingTimer.current);
      undo.forEach((stop) => stop());
    };
  }, [userId, showError]);

  // Messages count as read only while the page is really on screen.
  useEffect(() => {
    if (!lastId) return undefined;
    const read = () => {
      if (document.visibilityState === "visible") {
        markRead(userId).catch(() => {});
      }
    };
    read();
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, [lastId, userId]);

  useLayoutEffect(() => {
    list.current.scrollTop = list.current.scrollHeight;
  }, [lastId, isTyping]);

  const handleOlder = async () => {
    setIsLoading(true);
    try {
      const page = await fetchMessages(userId, messages[0]._id);
      setMessages((current) => merge(page.messages, current));
      setHasMore(page.hasMore);
    } catch (err) {
      showError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (event) => {
    setText(event.target.value);
    if (Date.now() - lastTypingSent.current > TYPING_EVERY_MS) {
      lastTypingSent.current = Date.now();
      sendTyping(userId);
    }
  };

  const handleSend = async (event) => {
    event.preventDefault();
    if (!text.trim() || isSending) return;
    setIsSending(true);
    try {
      const message = await sendMessage(userId, text);
      setMessages((current) => merge(current, [message]));
      setText("");
      lastTypingSent.current = 0;
    } catch (err) {
      showError(err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Box display="flex" flexDirection="column" flexGrow={1} minWidth={0}>
      <Box
        display="flex"
        alignItems="center"
        gap={1}
        px={2}
        minHeight={72}
        borderBottom={1}
        borderColor="divider"
      >
        <IconButton
          component={Link}
          to="/messages"
          aria-label="Back to chats"
          edge="start"
          color="inherit"
          sx={{ display: { md: "none" } }}
        >
          <ArrowBack />
        </IconButton>
        {friend && <UserRow user={friend} size={44} />}
      </Box>

      <Box
        ref={list}
        role="log"
        aria-label="Conversation"
        display="flex"
        flexDirection="column"
        flexGrow={1}
        gap={0.75}
        p={2}
        overflow="auto"
      >
        {/* Pushes a short conversation down to the input. */}
        <Box mt="auto" />
        {isLoading && (
          <CircularProgress size={24} sx={{ alignSelf: "center" }} />
        )}
        {!isLoading && hasMore && (
          <Button size="small" onClick={handleOlder}>
            Load older messages
          </Button>
        )}
        {!isLoading && messages.length === 0 && friend && (
          <Typography color="text.secondary" textAlign="center" py={4}>
            Say hello to {friend.firstName}.
          </Typography>
        )}
        {messages.map((message, index) => {
          const day = formatDay(message.createdAt);
          const isNewDay =
            index === 0 || day !== formatDay(messages[index - 1].createdAt);
          return (
            <Box key={message._id} display="contents">
              {isNewDay && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  textAlign="center"
                  py={1.5}
                >
                  {day}
                </Typography>
              )}
              <Bubble message={message} isOwn={message.from === ownId} />
            </Box>
          );
        })}
        {lastOwn?.readAt && lastOwn._id === lastId && (
          <Typography variant="body2" color="text.secondary" textAlign="right">
            Seen
          </Typography>
        )}
        {isTyping && (
          <Typography variant="body2" color="text.secondary" role="status">
            {friend?.firstName} is typing...
          </Typography>
        )}
      </Box>

      {isFriend ? (
        <Box component="form" onSubmit={handleSend} p={2}>
          <Box
            display="flex"
            alignItems="flex-end"
            border={1}
            borderColor="divider"
            borderRadius="24px"
            pl={2}
            pr={1}
            py={0.5}
          >
            <InputBase
              autoFocus
              fullWidth
              multiline
              maxRows={5}
              placeholder="Message..."
              inputProps={{
                maxLength: MAX_MESSAGE_LENGTH,
                "aria-label": "Message",
              }}
              value={text}
              onChange={handleChange}
              onKeyDown={(event) => {
                // Shift+Enter starts a new line. Enter may also be used to
                // finish a word in languages such as Hindi or Japanese.
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  handleSend(event);
                }
              }}
            />
            {text.trim() && (
              <Button type="submit" size="small" disabled={isSending}>
                Send
              </Button>
            )}
          </Box>
        </Box>
      ) : (
        <Typography color="text.secondary" textAlign="center" p={3}>
          You can only message your friends.
        </Typography>
      )}
    </Box>
  );
};

export default Chat;
