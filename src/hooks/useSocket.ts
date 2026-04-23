import { useAuthContext } from "@contexts";
import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";

const useSocket = (url: string) => {
  const {
    state: { token },
  } = useAuthContext();
  const [server, setServer] = useState<SocketIOClient.Socket | undefined>(
    undefined,
  );
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<SocketIOClient.Socket | undefined>(undefined);

  useEffect(() => {
    if (!url) return;
    if (!token) return;
    if (!isConnected) {
      console.log("connecting...");
      const socket = io.connect(url);
      socketRef.current = socket;

      socket.on("authenticated", () => {
        console.log("hook socket authenticated");
        // Only expose socket after authentication so consumers
        // don't emit events before the server handler is registered.
        setServer(socket);
      });
      socket.on("connect", () => {
        console.log("connected fired");
        setIsConnected(true);
        socket.emit("authenticate", {
          token: `${token}`,
        });
      });
    } else {
      console.log("already connected");
    }

    return () => {
      console.log("1st useEffect useSocket return");
      socketRef.current?.disconnect();
      socketRef.current = undefined;
      setIsConnected(false);
      setServer(undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, url]);

  useEffect(() => {
    if (server === undefined) return;
    console.log("useSocket hook adding event listeners");

    server.on("disconnect", (reason: string) => {
      console.log("hook server disconnected. reason = ", reason);
      setIsConnected(false);
    });
    server.on("connect_error", () => {
      console.log("hook connection error");
    });

    return () => {
      console.log("2st useEffect useSocket return");
      server?.off("connect_error");
      server?.off("disconnect");
      setIsConnected(false);
    };
  }, [server]);

  return server;
};

export default useSocket;
