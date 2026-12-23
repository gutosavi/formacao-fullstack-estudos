import React from "react";

const useOnlineStatus = () => {
  const [status, setStatus] = React.useState(navigator.onLine);

  React.useEffect(() => {
    const handleOnline = () => setStatus(true);
    const handleOffline = () => setStatus(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [setStatus]);

  return {
    status,
  };
};

export default useOnlineStatus;
