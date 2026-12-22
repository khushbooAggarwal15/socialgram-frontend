import { useEffect, useState } from "react";
import {
  AddBoxOutlined,
  DarkModeOutlined,
  Explore,
  ExploreOutlined,
  Home,
  HomeOutlined,
  LightModeOutlined,
  LogoutOutlined,
  PersonAdd,
  PersonAddOutlined,
  Search,
  Send,
  SendOutlined,
  VerifiedOutlined,
} from "@mui/icons-material";
import {
  Badge,
  Box,
  ButtonBase,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { connectRealtime, listen } from "api/realtime";
import ConfirmDialog from "components/ConfirmDialog";
import CreatePostDialog from "components/CreatePostDialog";
import Logo from "components/Logo";
import SearchDialog from "components/SearchDialog";
import StoryViewer from "components/StoryViewer";
import UserImage from "components/UserImage";
import { setLogout, setMode } from "state";
import {
  refreshConversations,
  refreshFriends,
  refreshStories,
} from "state/refresh";

// In px: plain numbers would be treated as spacing units in margins.
const SIDEBAR_WIDTH = { md: "72px", lg: "244px" };
const BAR_HEIGHT = 56;

const NavItem = ({ icon, label, isActive, showLabel, onClick }) => (
  <ButtonBase
    aria-label={label}
    aria-current={isActive ? "page" : undefined}
    onClick={onClick}
    sx={{
      gap: 2,
      p: 1.5,
      borderRadius: 1,
      justifyContent: "flex-start",
      "&:hover, &.Mui-focusVisible": { bgcolor: "action.hover" },
    }}
  >
    {icon}
    {showLabel && (
      <Typography fontSize={16} fontWeight={isActive ? 700 : 400}>
        {label}
      </Typography>
    )}
  </ButtonBase>
);

/** Navigation around every signed-in page: a side bar, or two bars on phones. */
const Layout = () => {
  const [dialog, setDialog] = useState(null); // "search", "post", "story" or "logout"
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { breakpoints, palette } = useTheme();
  const isDesktop = useMediaQuery(breakpoints.up("md"));
  const isWide = useMediaQuery(breakpoints.up("lg"));
  const user = useSelector((state) => state.user);
  const token = useSelector((state) => state.token);
  const friendCount = useSelector((state) => state.user?.friends?.length);
  const unreadCount = useSelector((state) =>
    state.conversations.reduce((sum, item) => sum + item.unreadCount, 0)
  );

  const requestCount = useSelector((state) => state.receivedRequests.length);

  // Live updates, for as long as somebody is signed in.
  useEffect(() => {
    if (!token) return undefined;
    const undo = [
      listen("connect", refreshConversations),
      listen("connect", refreshFriends),
      listen("friends", refreshFriends),
      listen("message", refreshConversations),
      listen("read", refreshConversations),
    ];
    const disconnect = connectRealtime(token);
    return () => {
      undo.forEach((stop) => stop());
      disconnect();
    };
  }, [token]);

  // Also without a live connection.
  useEffect(() => {
    refreshFriends();
  }, []);

  // A new friend may have stories. Look again when moving between pages, too.
  useEffect(() => {
    refreshStories();
  }, [friendCount, pathname]);

  if (!user) return null;

  const profilePath = `/profile/${user._id}`;
  const isHome = pathname === "/home";
  const isExplore = pathname === "/explore";
  const isProfile = pathname === profilePath;
  const isMessages = pathname.startsWith("/messages");
  const closeDialog = () => setDialog(null);

  const handleCreated = () => {
    closeDialog();
    // The new post belongs in the feed, not on somebody else's profile.
    if (!isHome && !isProfile) navigate("/home");
  };

  const messagesItem = {
    label: "Messages",
    icon: (
      <Badge badgeContent={unreadCount} color="error" max={9}>
        {isMessages ? <Send /> : <SendOutlined />}
      </Badge>
    ),
    isActive: isMessages,
    onClick: () => navigate("/messages"),
  };
  const requestsItem = {
    label: "Requests",
    icon: (
      <Badge badgeContent={requestCount} color="error" max={9}>
        {pathname === "/requests" ? <PersonAdd /> : <PersonAddOutlined />}
      </Badge>
    ),
    isActive: pathname === "/requests",
    onClick: () => navigate("/requests"),
  };
  const mainItems = [
    {
      label: "Home",
      icon: isHome ? <Home /> : <HomeOutlined />,
      isActive: isHome,
      onClick: () => navigate("/home"),
    },
    { label: "Search", icon: <Search />, onClick: () => setDialog("search") },
    {
      label: "Explore",
      icon: isExplore ? <Explore /> : <ExploreOutlined />,
      isActive: isExplore,
      onClick: () => navigate("/explore"),
    },
    // On phones these are in the top bar.
    ...(isDesktop ? [messagesItem, requestsItem] : []),
    {
      label: "Create",
      icon: <AddBoxOutlined />,
      onClick: () => setDialog("post"),
    },
    {
      label: "Profile",
      icon: <UserImage image={user.picturePath} size={24} />,
      isActive: isProfile,
      onClick: () => navigate(profilePath),
    },
  ];
  const settingItems = [
    ...(isDesktop ? [] : [messagesItem, requestsItem]),
    {
      label: "Premium",
      icon: <VerifiedOutlined />,
      isActive: pathname === "/premium",
      onClick: () => navigate("/premium"),
    },
    {
      label: palette.mode === "dark" ? "Light mode" : "Dark mode",
      icon:
        palette.mode === "dark" ? <LightModeOutlined /> : <DarkModeOutlined />,
      onClick: () => dispatch(setMode()),
    },
    {
      label: "Log out",
      icon: <LogoutOutlined />,
      onClick: () => setDialog("logout"),
    },
  ];
  const renderItem = (item) => (
    <NavItem key={item.label} showLabel={isWide} {...item} />
  );
  const barStyles = {
    position: "fixed",
    left: 0,
    zIndex: "appBar",
    display: "flex",
    bgcolor: "background.default",
  };

  return (
    <>
      {isDesktop ? (
        <Box
          component="nav"
          sx={{
            ...barStyles,
            top: 0,
            bottom: 0,
            width: SIDEBAR_WIDTH,
            flexDirection: "column",
            gap: 1,
            p: 1.5,
            borderRight: 1,
            borderColor: "divider",
          }}
        >
          <Logo
            size={isWide ? "2rem" : "0.85rem"}
            px={isWide ? 1.5 : 0}
            py={2}
            noWrap
          />
          {mainItems.map(renderItem)}
          <Box flexGrow={1} />
          {settingItems.map(renderItem)}
        </Box>
      ) : (
        <>
          <Box
            component="header"
            sx={{
              ...barStyles,
              top: 0,
              right: 0,
              height: BAR_HEIGHT,
              alignItems: "center",
              px: 2,
              borderBottom: 1,
              borderColor: "divider",
            }}
          >
            <Logo flexGrow={1} />
            {settingItems.map(({ label, icon, onClick }) => (
              <IconButton
                key={label}
                aria-label={label}
                color="inherit"
                onClick={onClick}
              >
                {icon}
              </IconButton>
            ))}
          </Box>
          <Box
            component="nav"
            sx={{
              ...barStyles,
              bottom: 0,
              right: 0,
              height: BAR_HEIGHT,
              alignItems: "center",
              justifyContent: "space-around",
              borderTop: 1,
              borderColor: "divider",
            }}
          >
            {mainItems.map(renderItem)}
          </Box>
        </>
      )}

      <Box
        component="main"
        sx={{
          ml: SIDEBAR_WIDTH,
          py: { xs: `${BAR_HEIGHT}px`, md: 4 },
          px: { md: 3 },
        }}
      >
        <Outlet context={{ openCreate: setDialog }} />
      </Box>

      {dialog === "search" && (
        <SearchDialog
          onClose={closeDialog}
          offset={isDesktop ? SIDEBAR_WIDTH : 0}
        />
      )}
      {(dialog === "post" || dialog === "story") && (
        <CreatePostDialog
          initialType={dialog}
          onClose={closeDialog}
          onPosted={handleCreated}
        />
      )}
      {dialog === "logout" && (
        <ConfirmDialog
          title="Log out?"
          text="You can log back in at any time."
          action="Log out"
          onConfirm={() => dispatch(setLogout())}
          onClose={closeDialog}
        />
      )}
      <StoryViewer />
    </>
  );
};

export default Layout;
