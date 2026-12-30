"""Verify positive TCP and UDP loopback and OS-denied non-loopback in both families."""
import errno
import json
import socket


results = {}
for family, local, denied in ((socket.AF_INET, '127.0.0.1', '192.0.2.99'),
                              (socket.AF_INET6, '::1', '2001:db8::99')):
    with socket.socket(family, socket.SOCK_STREAM) as listener:
        listener.settimeout(2)
        listener.bind((local, 0))
        listener.listen(1)
        with socket.socket(family, socket.SOCK_STREAM) as client:
            client.settimeout(2)
            client.connect(listener.getsockname())
            accepted, _ = listener.accept()
            with accepted:
                accepted.settimeout(2)
                client.sendall(b'x')
                assert accepted.recv(1) == b'x'
    with socket.socket(family, socket.SOCK_DGRAM) as receiver, socket.socket(family, socket.SOCK_DGRAM) as sender:
        receiver.settimeout(2)
        receiver.bind((local, 0))
        sender.sendto(b'x', receiver.getsockname())
        assert receiver.recv(1) == b'x'
    result = {}
    for protocol in (socket.SOCK_STREAM, socket.SOCK_DGRAM):
        with socket.socket(family, protocol) as probe:
            probe.settimeout(2)
            status = probe.connect_ex((denied, 9))
            assert status in (errno.EPERM, errno.EACCES)
            result[protocol.name] = errno.errorcode[status]
    results[family.name] = dict(tcp_loopback=True, udp_loopback=True, non_loopback=result)
print(json.dumps(results))
