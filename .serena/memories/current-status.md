# Current status (2026-12-16 ~10:35)

## Goal
New OS on SD: add **MTruck** Wi-Fi (keep POCO), later strip AI + fast stream, redeploy stack. Laptop stays on current Wi-Fi (OnePlus) — do **not** switch laptop to MTruck.

## Blocker now
Laptop Ethernet `192.168.137.1` link **Up 1 Gbps**, ICS `SharedAccess` started, but **no Pi IP/SSH** (no ARP client, 0 unicast RX). Old IPs (`192.168.0.215`, `10.234.185.73`) also closed.

## Ready script
`scripts/add_mtruck_wifi.py` — once SSH works: `python scripts/add_mtruck_wifi.py <pi-ip>`
Adds MTruck priority 120, POCO 80.

## Transfer to new OS
Yes: SFTP `scripts/` + apt/pip deps + systemd units (`install_autostart.py`). Not required to clone old disk image.
