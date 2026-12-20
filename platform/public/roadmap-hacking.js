/* Lộ trình học khóa Ethical Hacking, 21 module. Nội dung tự biên soạn. */
self.ROADMAPS = self.ROADMAPS || {};
self.ROADMAPS['ethical-hacking'] = {
 "course": "ethical-hacking",
 "root": [
  "Ethical Hacking",
  "21 module"
 ],
 "phases": [
  {
   "id": "protect",
   "name": "Foundation",
   "vi": "Nền tảng",
   "desc": "Thuật ngữ, quy trình hacking, luật và phạm vi được phép.",
   "domains": [
    1
   ]
  },
  {
   "id": "detect",
   "name": "Reconnaissance",
   "vi": "Trinh sát",
   "desc": "Thu thập thông tin, quét và liệt kê để vẽ bản đồ mục tiêu.",
   "domains": [
    2
   ]
  },
  {
   "id": "respond",
   "name": "Gaining Access",
   "vi": "Xâm nhập",
   "desc": "Từ lỗ hổng đến chiếm quyền, duy trì truy cập và né phát hiện.",
   "domains": [
    3,
    4
   ]
  },
  {
   "id": "predict",
   "name": "Applications",
   "vi": "Ứng dụng",
   "desc": "Máy chủ web, ứng dụng web và SQL injection.",
   "domains": [
    5
   ]
  },
  {
   "id": "extra",
   "name": "Modern Surface",
   "vi": "Bề mặt hiện đại",
   "desc": "Không dây, di động, IoT/OT, cloud, mật mã và an ninh AI.",
   "domains": [
    6,
    7,
    8,
    9,
    10
   ]
  }
 ],
 "doms": [
  {
   "id": 1,
   "vi": "Đạo đức và phương pháp",
   "name": "Ethics and Methodology",
   "w": 6,
   "mods": [
    1
   ]
  },
  {
   "id": 2,
   "vi": "Khám phá mục tiêu",
   "name": "Discovering the Target",
   "w": 21,
   "mods": [
    2,
    3,
    4
   ]
  },
  {
   "id": 3,
   "vi": "Xâm nhập máy",
   "name": "Breaking into Hosts",
   "w": 17,
   "mods": [
    5,
    6,
    7
   ]
  },
  {
   "id": 4,
   "vi": "Tấn công mạng và con người",
   "name": "Network and Human Attacks",
   "w": 14,
   "mods": [
    8,
    9,
    10,
    11,
    12
   ]
  },
  {
   "id": 5,
   "vi": "Tấn công web",
   "name": "Web Attacks",
   "w": 16,
   "mods": [
    13,
    14,
    15
   ]
  },
  {
   "id": 6,
   "vi": "Tấn công không dây",
   "name": "Wireless Attacks",
   "w": 6,
   "mods": [
    16
   ]
  },
  {
   "id": 7,
   "vi": "Di động và thiết bị kết nối",
   "name": "Mobile and Connected Devices",
   "w": 8,
   "mods": [
    17,
    18
   ]
  },
  {
   "id": 8,
   "vi": "Cloud",
   "name": "Cloud",
   "w": 6,
   "mods": [
    19
   ]
  },
  {
   "id": 9,
   "vi": "Mật mã ứng dụng",
   "name": "Applied Cryptography",
   "w": 6,
   "mods": [
    20
   ]
  },
  {
   "id": 10,
   "vi": "An ninh AI",
   "name": "AI Security",
   "w": 6,
   "mods": [
    21
   ]
  }
 ],
 "plan": [
  [
   "Tuần 1",
   "Nền tảng và trinh sát thụ động",
   [
    1,
    2
   ],
   "Đọc Phụ lục A (Linux, mạng) trước nếu chưa vững. Nắm 5 giai đoạn hacking, Cyber Kill Chain, MITRE ATT&CK. Tập OSINT: Google dork, whois, DNS, crt.sh."
  ],
  [
   "Tuần 2",
   "Quét, liệt kê, đánh giá lỗ hổng",
   [
    3,
    4,
    5
   ],
   "Domain trinh sát chiếm 21% đề, nhiều nhất. Thuộc cờ TCP và các kiểu quét Nmap. Chạy thử OpenVAS/Nessus Essentials trên lab, đọc điểm CVSS."
  ],
  [
   "Tuần 3",
   "Tấn công hệ thống và mã độc",
   [
    6,
    7
   ],
   "Bẻ mật khẩu, leo thang đặc quyền, duy trì truy cập, xóa dấu vết. Phân biệt các loại mã độc, phân tích tĩnh và động."
  ],
  [
   "Tuần 4",
   "Mạng: sniffing, social engineering, DoS, session",
   [
    8,
    9,
    10,
    11
   ],
   "Thực hành Wireshark, ARP spoofing trong lab cô lập. Thuộc các kiểu DoS theo lớp và cách chống session hijacking."
  ],
  [
   "Tuần 5",
   "Né IDS, firewall, honeypot và máy chủ web",
   [
    12,
    13
   ],
   "Kỹ thuật né tránh của Nmap, đọc luật Snort cơ bản. Tấn công máy chủ web: directory traversal, cấu hình sai."
  ],
  [
   "Tuần 6",
   "Ứng dụng web và SQL injection",
   [
    14,
    15
   ],
   "Domain web chiếm 16% đề. Học thuộc OWASP Top 10, làm các bài PortSwigger Web Security Academy về XSS, SQLi."
  ],
  [
   "Tuần 7",
   "Wi-Fi, di động, IoT/OT, cloud, mật mã",
   [
    16,
    17,
    18,
    19,
    20
   ],
   "Năm module, mỗi module 6–8% đề. Tập trung phân biệt chuẩn Wi-Fi, OWASP Mobile Top 10, Modbus, mô hình trách nhiệm chung cloud, thuật toán mật mã."
  ],
  [
   "Tuần 8",
   "An ninh AI, ôn tổng và thi thử",
   [
    21
   ],
   "Học M21: OWASP Top 10 cho ứng dụng LLM, prompt injection, agent và RAG; luyện 100 câu M21 ở Thi thử. Sau đó làm ít nhất 3 đề thi thử 125 câu trong 4 giờ. Mục tiêu từ 80%, không domain nào dưới 70%. Đọc Phụ lục D để luyện thi thực hành."
  ]
 ],
 "modules": {
  "1": {
   "vi": "Đạo đức, pháp lý và quy trình kiểm thử",
   "en": "Ethics, Law and Testing Methodology",
   "goal": "Nắm thuật ngữ, các giai đoạn tấn công, khung tham chiếu và giới hạn pháp lý của người kiểm thử.",
   "map": [
    [
     "Khái niệm",
     [
      "CIA và tính xác thực, chống chối bỏ",
      "Threat, vulnerability, exploit, risk",
      "Zero-day, payload, attack vector",
      "Hacker: white, black, gray hat, hacktivist, script kiddie, APT"
     ]
    ],
    [
     "Quy trình hacking",
     [
      "Reconnaissance",
      "Scanning",
      "Gaining access",
      "Maintaining access",
      "Clearing tracks"
     ]
    ],
    [
     "Khung tham chiếu",
     [
      "Cyber Kill Chain (7 bước)",
      "MITRE ATT&CK: TTP",
      "Diamond Model",
      "Defense in depth"
     ]
    ],
    [
     "Pháp lý và đạo đức",
     [
      "Phải có văn bản ủy quyền, phạm vi (scope), RoE",
      "PCI DSS, HIPAA, GDPR, SOX, ISO 27001",
      "Luật An ninh mạng VN 2018",
      "Báo cáo, không tự ý khai thác ngoài phạm vi"
     ]
    ]
   ],
   "keys": [
    "5 giai đoạn hacking",
    "Cyber Kill Chain",
    "TTP",
    "Rules of Engagement",
    "Hacker classes"
   ],
   "practice": [
    "Đọc 14 tactic của MITRE ATT&CK Enterprise, ghi lại 1 kỹ thuật cho mỗi tactic."
   ],
   "refs": [
    [
     "MITRE ATT&CK",
     "https://attack.mitre.org/"
    ],
    [
     "Lockheed Martin: Cyber Kill Chain",
     "https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html"
    ],
    [
     "NIST SP 800-115: Kiểm thử bảo mật kỹ thuật",
     "https://csrc.nist.gov/pubs/sp/800/115/final"
    ]
   ]
  },
  "2": {
   "vi": "OSINT và lập hồ sơ mục tiêu",
   "en": "OSINT and Target Profiling",
   "goal": "Thu thập tối đa thông tin về mục tiêu trước khi chạm vào hệ thống, ưu tiên nguồn công khai.",
   "map": [
    [
     "Thụ động",
     [
      "Search engine, Google dorking: site:, filetype:, intitle:, inurl:",
      "Shodan, Censys: thiết bị lộ ra Internet",
      "Mạng xã hội, tin tuyển dụng",
      "Wayback Machine, tài liệu công khai, metadata"
     ]
    ],
    [
     "Chủ động",
     [
      "DNS: A, MX, NS, TXT, zone transfer (AXFR)",
      "Whois, RIR (APNIC, ARIN)",
      "Traceroute vẽ đường mạng",
      "Email header, theo dõi email"
     ]
    ],
    [
     "Công cụ",
     [
      "theHarvester, Maltego, Recon-ng",
      "OSINT Framework",
      "crt.sh: tìm subdomain qua chứng chỉ",
      "nslookup, dig, whois"
     ]
    ],
    [
     "Phòng chống",
     [
      "Giảm thông tin công khai",
      "Chặn zone transfer",
      "Whois privacy",
      "Rà soát metadata trước khi đăng"
     ]
    ]
   ],
   "keys": [
    "Google dork",
    "Zone transfer",
    "Whois",
    "Shodan",
    "OSINT",
    "Passive vs active"
   ],
   "practice": [
    "Tra DNS, whois, crt.sh cho một tên miền của chính bạn hoặc tên miền lab.",
    "Thử 5 Google dork trên Google Hacking Database (chỉ để đọc, không khai thác)."
   ],
   "refs": [
    [
     "OSINT Framework",
     "https://osintframework.com/"
    ],
    [
     "Exploit-DB: Google Hacking Database",
     "https://www.exploit-db.com/google-hacking-database"
    ],
    [
     "theHarvester (GitHub)",
     "https://github.com/laramies/theHarvester"
    ]
   ]
  },
  "3": {
   "vi": "Dò máy, cổng và dịch vụ",
   "en": "Host, Port and Service Discovery",
   "goal": "Xác định máy đang sống, cổng mở, dịch vụ, phiên bản và hệ điều hành của mục tiêu.",
   "map": [
    [
     "Nền TCP/IP",
     [
      "Cờ: SYN, ACK, RST, FIN, PSH, URG",
      "Bắt tay 3 bước",
      "Cổng đóng trả RST, cổng lọc không trả lời",
      "UDP: cổng đóng trả ICMP port unreachable"
     ]
    ],
    [
     "Kiểu quét",
     [
      "Ping sweep, ARP scan (-sn)",
      "TCP connect (-sT), SYN/half-open (-sS)",
      "FIN, NULL, Xmas (-sF, -sN, -sX)",
      "ACK scan dò firewall (-sA)",
      "UDP scan (-sU), Idle/zombie scan (-sI)"
     ]
    ],
    [
     "Nhận diện",
     [
      "Banner grabbing",
      "Service/version (-sV)",
      "OS fingerprint (-O), TTL, window size",
      "NSE script (-sC, --script)"
     ]
    ],
    [
     "Né tránh",
     [
      "Phân mảnh gói (-f), MTU",
      "Decoy (-D), spoof IP/MAC",
      "Thay đổi timing (-T0..-T5)",
      "Source port (-g)"
     ]
    ]
   ],
   "keys": [
    "SYN scan",
    "Xmas scan",
    "Idle scan",
    "-sV -O -sC",
    "TTL fingerprint",
    "Banner grabbing"
   ],
   "practice": [
    "Quét máy lab Metasploitable bằng Nmap với từng kiểu quét, so sánh kết quả.",
    "Bắt gói Wireshark khi chạy -sS để thấy RST thay cho ACK cuối."
   ],
   "refs": [
    [
     "Nmap Reference Guide",
     "https://nmap.org/book/man.html"
    ],
    [
     "IANA: danh sách cổng dịch vụ",
     "https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml"
    ],
    [
     "RFC 9293: TCP",
     "https://www.rfc-editor.org/rfc/rfc9293"
    ]
   ]
  },
  "4": {
   "vi": "Khai thác thông tin từ dịch vụ",
   "en": "Extracting Service Details",
   "goal": "Từ cổng mở, rút ra người dùng, nhóm, chia sẻ, dịch vụ và cấu hình để chọn hướng tấn công.",
   "map": [
    [
     "Dịch vụ thường liệt kê",
     [
      "NetBIOS 137–139, SMB 445",
      "SNMP 161: community public/private",
      "LDAP 389, Kerberos 88",
      "NTP 123, NFS 2049, SMTP 25 (VRFY, EXPN)",
      "DNS 53: zone transfer"
     ]
    ],
    [
     "Công cụ",
     [
      "enum4linux, smbclient, rpcclient",
      "snmpwalk, onesixtyone",
      "ldapsearch",
      "nbtstat, net view"
     ]
    ],
    [
     "Thu được",
     [
      "Danh sách user, group",
      "Share, chính sách mật khẩu",
      "Phiên bản dịch vụ",
      "Tên máy, domain"
     ]
    ],
    [
     "Phòng chống",
     [
      "Tắt dịch vụ không dùng",
      "Đổi community SNMP, dùng SNMPv3",
      "Chặn null session",
      "Tắt VRFY/EXPN trên SMTP"
     ]
    ]
   ],
   "keys": [
    "SNMP community",
    "Null session",
    "LDAP",
    "SMTP VRFY",
    "Cổng 137–139, 445, 161, 389"
   ],
   "practice": [
    "Chạy enum4linux và snmpwalk với máy lab, liệt kê user và share."
   ],
   "refs": [
    [
     "HackTricks: Pentesting network services",
     "https://book.hacktricks.wiki/"
    ],
    [
     "Net-SNMP",
     "http://www.net-snmp.org/"
    ]
   ]
  },
  "5": {
   "vi": "Tìm và xếp hạng điểm yếu",
   "en": "Finding and Rating Weaknesses",
   "goal": "Tìm, phân loại và chấm điểm lỗ hổng để ưu tiên đúng việc cần làm.",
   "map": [
    [
     "Vòng đời",
     [
      "Pre-assessment: tài sản, phạm vi",
      "Assessment: quét, xác minh",
      "Post-assessment: rủi ro, khắc phục, quét lại"
     ]
    ],
    [
     "Loại đánh giá",
     [
      "Active và passive",
      "Internal và external",
      "Host-based, network-based",
      "Credentialed và non-credentialed",
      "Application, database, wireless"
     ]
    ],
    [
     "Chấm điểm",
     [
      "CVE: mã định danh",
      "CWE: loại điểm yếu",
      "CVSS: 0–10 (Low, Medium, High, Critical)",
      "NVD, CISA KEV, EPSS"
     ]
    ],
    [
     "Công cụ",
     [
      "Nessus, OpenVAS/Greenbone",
      "Qualys, Nikto",
      "Nuclei",
      "AI hỗ trợ tóm tắt và ưu tiên kết quả"
     ]
    ]
   ],
   "keys": [
    "CVE vs CWE",
    "CVSS",
    "Credentialed scan",
    "False positive",
    "CISA KEV"
   ],
   "practice": [
    "Cài Greenbone Community Edition, quét máy lab, đọc 3 lỗ hổng Critical và cách vá."
   ],
   "refs": [
    [
     "FIRST: CVSS",
     "https://www.first.org/cvss/"
    ],
    [
     "NVD",
     "https://nvd.nist.gov/"
    ],
    [
     "CISA Known Exploited Vulnerabilities",
     "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
    ],
    [
     "MITRE CWE",
     "https://cwe.mitre.org/"
    ]
   ]
  },
  "6": {
   "vi": "Xâm nhập và leo thang trên máy",
   "en": "Compromising and Escalating on Hosts",
   "goal": "Đi hết chuỗi chiếm quyền: có truy cập, leo thang, duy trì và xóa dấu vết.",
   "map": [
    [
     "Gaining access",
     [
      "Bẻ mật khẩu: dictionary, brute force, hybrid, rainbow table",
      "Online (Hydra) và offline (John, Hashcat)",
      "Pass-the-hash, Kerberoasting, LLMNR/NBT-NS poisoning",
      "Khai thác lỗ hổng: Metasploit, buffer overflow"
     ]
    ],
    [
     "Leo thang",
     [
      "Horizontal và vertical",
      "Windows: DLL hijacking, dịch vụ cấu hình sai, token",
      "Linux: SUID, sudo sai, cron, kernel exploit",
      "Công cụ dò: winPEAS, linPEAS"
     ]
    ],
    [
     "Duy trì",
     [
      "Backdoor, rootkit",
      "Scheduled task, registry Run key",
      "Steganography, NTFS ADS",
      "Keylogger, spyware"
     ]
    ],
    [
     "Xóa dấu vết",
     [
      "Xóa log: wevtutil, clearev",
      "Sửa timestamp",
      "Event ID 1102 khi xóa audit log",
      "Phòng thủ: gửi log ra SIEM"
     ]
    ]
   ],
   "keys": [
    "Rainbow table",
    "Salt",
    "Pass-the-hash",
    "Kerberoasting",
    "SUID",
    "NTFS ADS",
    "Event ID 1102"
   ],
   "practice": [
    "Bẻ hash mẫu bằng John/Hashcat với wordlist rockyou.",
    "Làm một máy Linux privesc trên TryHackMe hoặc VulnHub."
   ],
   "refs": [
    [
     "GTFOBins: lạm dụng binary Linux",
     "https://gtfobins.github.io/"
    ],
    [
     "LOLBAS: binary Windows",
     "https://lolbas-project.github.io/"
    ],
    [
     "Hashcat wiki",
     "https://hashcat.net/wiki/"
    ],
    [
     "Metasploit Docs",
     "https://docs.metasploit.com/"
    ]
   ]
  },
  "7": {
   "vi": "Hiểu về mã độc",
   "en": "Understanding Malware",
   "goal": "Phân biệt các loại mã độc, cách lây và cách phân tích, phát hiện.",
   "map": [
    [
     "Loại",
     [
      "Virus cần file chủ; worm tự lây",
      "Trojan, RAT, backdoor",
      "Ransomware, rootkit, botnet",
      "Fileless malware, APT",
      "Virus: polymorphic, metamorphic, macro, boot sector"
     ]
    ],
    [
     "Thành phần",
     [
      "Dropper, downloader, loader",
      "Crypter, packer né AV",
      "Payload, C2 (command and control)",
      "Exploit kit"
     ]
    ],
    [
     "Phân tích",
     [
      "Tĩnh: hash, strings, PE header, import",
      "Động: sandbox, theo dõi process, registry, mạng",
      "VirusTotal, YARA",
      "Sysinternals: Process Monitor, Autoruns"
     ]
    ],
    [
     "Phòng chống",
     [
      "AV/EDR, application allowlisting",
      "Vá hệ thống, tắt macro",
      "Sao lưu offline chống ransomware",
      "Đào tạo người dùng"
     ]
    ]
   ],
   "keys": [
    "Virus vs worm vs trojan",
    "Polymorphic",
    "Fileless",
    "Packer",
    "Static vs dynamic analysis",
    "YARA"
   ],
   "practice": [
    "Phân tích tĩnh một mẫu an toàn (EICAR) và đọc báo cáo VirusTotal của một hash công khai."
   ],
   "refs": [
    [
     "MITRE ATT&CK: Software",
     "https://attack.mitre.org/software/"
    ],
    [
     "YARA docs",
     "https://yara.readthedocs.io/"
    ],
    [
     "Microsoft Sysinternals",
     "https://learn.microsoft.com/en-us/sysinternals/"
    ],
    [
     "ANY.RUN: báo cáo sandbox công khai",
     "https://any.run/"
    ]
   ]
  },
  "8": {
   "vi": "Chặn bắt lưu lượng",
   "en": "Traffic Interception",
   "goal": "Hiểu cách bắt lưu lượng trên mạng switch và cách chống.",
   "map": [
    [
     "Kiểu",
     [
      "Passive (hub) và active (switch)",
      "SPAN port, network tap",
      "Promiscuous mode"
     ]
    ],
    [
     "Tấn công",
     [
      "MAC flooding: tràn bảng CAM",
      "ARP spoofing/poisoning, MITM",
      "DHCP starvation, rogue DHCP",
      "DNS poisoning, VLAN hopping (switch spoofing, double tagging)"
     ]
    ],
    [
     "Công cụ",
     [
      "Wireshark: filter ip.addr, tcp.port, http",
      "tcpdump",
      "Ettercap, Bettercap",
      "macof, Yersinia"
     ]
    ],
    [
     "Phòng chống",
     [
      "Port security",
      "DHCP snooping, Dynamic ARP Inspection",
      "Mã hóa: HTTPS, SSH, VPN",
      "Phát hiện promiscuous"
     ]
    ]
   ],
   "keys": [
    "ARP poisoning",
    "MAC flooding",
    "DHCP snooping",
    "DAI",
    "Port security",
    "Wireshark filter"
   ],
   "practice": [
    "Trong lab cô lập: ARP spoofing bằng Bettercap và quan sát bằng Wireshark."
   ],
   "refs": [
    [
     "Wireshark User Guide",
     "https://www.wireshark.org/docs/wsug_html_chunked/"
    ],
    [
     "Wireshark Display Filter Reference",
     "https://www.wireshark.org/docs/dfref/"
    ]
   ]
  },
  "9": {
   "vi": "Thao túng con người",
   "en": "Manipulating People",
   "goal": "Nhận diện các kỹ thuật lừa người và xây dựng biện pháp phòng.",
   "map": [
    [
     "Dựa trên con người",
     [
      "Impersonation, giả nhân viên IT",
      "Tailgating, piggybacking",
      "Shoulder surfing, dumpster diving",
      "Eavesdropping"
     ]
    ],
    [
     "Dựa trên máy tính",
     [
      "Phishing, spear phishing, whaling",
      "Vishing, smishing, quishing (QR)",
      "Pharming, watering hole",
      "Deepfake giọng nói, video bằng AI"
     ]
    ],
    [
     "Insider",
     [
      "Nhân viên bất mãn",
      "Insider vô tình",
      "Identity theft"
     ]
    ],
    [
     "Phòng chống",
     [
      "Đào tạo nhận thức, phishing mô phỏng",
      "Quy trình xác minh 2 kênh",
      "SPF, DKIM, DMARC",
      "MFA chống phishing (FIDO2)"
     ]
    ]
   ],
   "keys": [
    "Spear phishing",
    "Whaling",
    "Pretexting",
    "Tailgating",
    "DMARC",
    "Deepfake"
   ],
   "practice": [
    "Phân tích header một email phishing mẫu: SPF, DKIM, DMARC, đường đi."
   ],
   "refs": [
    [
     "CISA: Avoiding Social Engineering and Phishing",
     "https://www.cisa.gov/news-events/news/avoiding-social-engineering-and-phishing-attacks"
    ],
    [
     "GoPhish (mô phỏng phishing có ủy quyền)",
     "https://getgophish.com/"
    ]
   ]
  },
  "10": {
   "vi": "Tấn công tính sẵn sàng",
   "en": "Attacks on Availability",
   "goal": "Phân loại DoS/DDoS theo lớp và biết các biện pháp giảm thiểu.",
   "map": [
    [
     "Theo lớp",
     [
      "Volumetric: UDP flood, ICMP flood, amplification",
      "Protocol: SYN flood, Ping of Death, Smurf, fragmentation",
      "Application (L7): HTTP flood, Slowloris"
     ]
    ],
    [
     "Amplification",
     [
      "DNS, NTP (monlist), Memcached, SSDP",
      "Spoof IP nạn nhân",
      "Hệ số khuếch đại"
     ]
    ],
    [
     "Botnet",
     [
      "C2, IRC/HTTP/P2P",
      "Mirai và IoT",
      "Booter/stresser"
     ]
    ],
    [
     "Giảm thiểu",
     [
      "SYN cookies",
      "Rate limiting, blackhole/sinkhole",
      "Scrubbing, CDN, Anycast",
      "BCP 38: lọc IP giả mạo (ingress filtering)"
     ]
    ]
   ],
   "keys": [
    "SYN flood",
    "Smurf",
    "Slowloris",
    "Amplification",
    "SYN cookies",
    "BCP 38"
   ],
   "practice": [
    "Đọc biểu đồ một vụ DDoS công khai (Cloudflare Radar) và xác định lớp tấn công."
   ],
   "refs": [
    [
     "Cloudflare Learning: DDoS",
     "https://www.cloudflare.com/learning/ddos/what-is-a-ddos-attack/"
    ],
    [
     "CISA: Understanding DoS",
     "https://www.cisa.gov/news-events/news/understanding-denial-service-attacks"
    ],
    [
     "BCP 38 (RFC 2827)",
     "https://www.rfc-editor.org/rfc/rfc2827"
    ]
   ]
  },
  "11": {
   "vi": "Đánh cắp phiên làm việc",
   "en": "Stealing Sessions",
   "goal": "Hiểu cách chiếm phiên ở lớp mạng và lớp ứng dụng, cách bảo vệ phiên.",
   "map": [
    [
     "Lớp ứng dụng",
     [
      "Đánh cắp cookie qua XSS",
      "Session fixation",
      "Đoán, dự đoán session ID",
      "CSRF",
      "Man-in-the-browser"
     ]
    ],
    [
     "Lớp mạng",
     [
      "TCP hijacking: đoán sequence number",
      "UDP hijacking",
      "RST hijacking",
      "Blind hijacking"
     ]
    ],
    [
     "Công cụ",
     [
      "Burp Suite",
      "OWASP ZAP",
      "Bettercap"
     ]
    ],
    [
     "Phòng chống",
     [
      "Cookie: HttpOnly, Secure, SameSite",
      "Tạo session ID mới sau đăng nhập",
      "Hết hạn phiên, đăng xuất phía server",
      "HTTPS toàn trang, HSTS"
     ]
    ]
   ],
   "keys": [
    "Session fixation",
    "HttpOnly",
    "SameSite",
    "Sequence prediction",
    "HSTS"
   ],
   "practice": [
    "Làm lab session/cookie trên PortSwigger Web Security Academy."
   ],
   "refs": [
    [
     "OWASP Session Management Cheat Sheet",
     "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html"
    ],
    [
     "PortSwigger: Authentication & sessions",
     "https://portswigger.net/web-security/authentication"
    ]
   ]
  },
  "12": {
   "vi": "Vượt qua lớp phòng thủ mạng",
   "en": "Bypassing Network Defenses",
   "goal": "Hiểu thiết bị phòng thủ hoạt động thế nào và kẻ tấn công né chúng ra sao.",
   "map": [
    [
     "Thiết bị",
     [
      "IDS/IPS: signature, anomaly; NIDS, HIDS",
      "Firewall: packet filter, stateful, proxy, NGFW, WAF",
      "Honeypot: low, medium, high interaction; honeynet"
     ]
    ],
    [
     "Né IDS",
     [
      "Phân mảnh, chồng mảnh",
      "Mã hóa, obfuscation, Unicode",
      "Insertion và evasion",
      "Làm chậm, đổi thứ tự gói"
     ]
    ],
    [
     "Né firewall",
     [
      "Tunneling: HTTP, DNS, ICMP, SSH",
      "Source routing, spoof IP",
      "Dùng cổng cho phép (80, 443, 53)",
      "Proxy, VPN, Tor"
     ]
    ],
    [
     "Phát hiện honeypot",
     [
      "Phản hồi quá đều, dịch vụ giả",
      "Độ trễ bất thường",
      "Công cụ: Send-Safe Honeypot Hunter"
     ]
    ]
   ],
   "keys": [
    "Signature vs anomaly",
    "Insertion attack",
    "DNS tunneling",
    "Honeypot interaction level",
    "Snort rule"
   ],
   "practice": [
    "Viết một luật Snort/Suricata đơn giản phát hiện Nmap Xmas scan."
   ],
   "refs": [
    [
     "Suricata docs: Rules",
     "https://docs.suricata.io/en/latest/rules/"
    ],
    [
     "Snort 3 docs",
     "https://docs.snort.org/"
    ],
    [
     "NIST SP 800-94: IDPS",
     "https://csrc.nist.gov/pubs/sp/800/94/final"
    ]
   ]
  },
  "13": {
   "vi": "Tấn công máy chủ web",
   "en": "Web Server Attacks",
   "goal": "Biết các điểm yếu thường gặp ở máy chủ web và quy trình kiểm thử.",
   "map": [
    [
     "Tấn công",
     [
      "Directory traversal (../)",
      "Cấu hình sai, file mặc định, directory listing",
      "HTTP response splitting",
      "Web cache poisoning",
      "DNS hijacking, defacement"
     ]
    ],
    [
     "Quy trình",
     [
      "Thu thập: banner, whois, robots.txt",
      "Mirror site, dò thư mục ẩn",
      "Quét lỗ hổng: Nikto",
      "Khai thác, bẻ mật khẩu quản trị"
     ]
    ],
    [
     "Công cụ",
     [
      "Nikto, Nmap http-* scripts",
      "Gobuster, ffuf, dirb",
      "Burp Suite",
      "WhatWeb"
     ]
    ],
    [
     "Phòng chống",
     [
      "Vá, ẩn banner phiên bản",
      "Gỡ file mẫu, tắt directory listing",
      "Tách quyền, chạy dưới user thấp",
      "WAF, HTTPS, header bảo mật"
     ]
    ]
   ],
   "keys": [
    "Directory traversal",
    "Banner grabbing",
    "robots.txt",
    "Nikto",
    "Hardening"
   ],
   "practice": [
    "Quét DVWA hoặc Metasploitable bằng Nikto và Gobuster, liệt kê phát hiện."
   ],
   "refs": [
    [
     "OWASP Web Security Testing Guide",
     "https://owasp.org/www-project-web-security-testing-guide/"
    ],
    [
     "Mozilla: HTTP security headers",
     "https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers"
    ]
   ]
  },
  "14": {
   "vi": "Tấn công ứng dụng web",
   "en": "Web Application Attacks",
   "goal": "Nắm OWASP Top 10 và cách kiểm thử ứng dụng web có hệ thống.",
   "map": [
    [
     "OWASP Top 10 (2021)",
     [
      "A01 Broken Access Control",
      "A02 Cryptographic Failures",
      "A03 Injection (gồm XSS)",
      "A04 Insecure Design, A05 Misconfiguration",
      "A06–A10: thành phần lỗi thời, xác thực, toàn vẹn, logging, SSRF"
     ]
    ],
    [
     "Lỗ hổng hay hỏi",
     [
      "XSS: reflected, stored, DOM",
      "CSRF, IDOR",
      "Command injection, file inclusion (LFI/RFI)",
      "XXE, SSRF",
      "Insecure deserialization"
     ]
    ],
    [
     "API và webhook",
     [
      "OWASP API Security Top 10",
      "Lộ API key, thiếu rate limit",
      "JWT: alg none, khóa yếu"
     ]
    ],
    [
     "Phòng chống",
     [
      "Kiểm tra đầu vào, encode đầu ra",
      "CSP, cookie an toàn",
      "Kiểm soát truy cập phía server",
      "WAF chỉ là lớp phụ"
     ]
    ]
   ],
   "keys": [
    "OWASP Top 10",
    "Stored XSS",
    "CSRF",
    "IDOR",
    "SSRF",
    "LFI/RFI",
    "JWT"
   ],
   "practice": [
    "Làm hết các bài Apprentice của PortSwigger Web Security Academy về XSS, CSRF, access control.",
    "Chạy OWASP Juice Shop bằng Docker, giải 10 thử thách."
   ],
   "refs": [
    [
     "OWASP Top 10",
     "https://owasp.org/Top10/"
    ],
    [
     "PortSwigger Web Security Academy",
     "https://portswigger.net/web-security"
    ],
    [
     "OWASP Juice Shop",
     "https://owasp.org/www-project-juice-shop/"
    ],
    [
     "OWASP API Security Top 10",
     "https://owasp.org/API-Security/"
    ]
   ]
  },
  "15": {
   "vi": "Chèn lệnh vào cơ sở dữ liệu",
   "en": "Database Injection",
   "goal": "Hiểu các dạng SQLi, cách phát hiện, khai thác trên lab và cách phòng đúng.",
   "map": [
    [
     "Dạng",
     [
      "In-band: error-based, UNION-based",
      "Blind: boolean-based, time-based",
      "Out-of-band (DNS, HTTP)",
      "Second-order"
     ]
    ],
    [
     "Kỹ thuật",
     [
      "Dấu hiệu: ' gây lỗi",
      "Tautology: ' OR 1=1--",
      "ORDER BY dò số cột, UNION SELECT",
      "Đọc schema: information_schema",
      "Né WAF: comment, đổi hoa thường, encode"
     ]
    ],
    [
     "Công cụ",
     [
      "sqlmap",
      "Burp Suite (Repeater, Intruder)",
      "jSQL Injection"
     ]
    ],
    [
     "Phòng chống",
     [
      "Prepared statement / parameterized query",
      "Stored procedure an toàn",
      "Allowlist đầu vào",
      "Least privilege cho tài khoản DB",
      "Không trả lỗi chi tiết"
     ]
    ]
   ],
   "keys": [
    "UNION-based",
    "Blind time-based",
    "information_schema",
    "sqlmap",
    "Parameterized query"
   ],
   "practice": [
    "Làm các bài SQL injection trên PortSwigger và DVWA (mức Low → Medium)."
   ],
   "refs": [
    [
     "OWASP SQL Injection Prevention Cheat Sheet",
     "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html"
    ],
    [
     "PortSwigger: SQL injection",
     "https://portswigger.net/web-security/sql-injection"
    ],
    [
     "sqlmap",
     "https://sqlmap.org/"
    ]
   ]
  },
  "16": {
   "vi": "Tấn công Wi-Fi và Bluetooth",
   "en": "Wi-Fi and Bluetooth Attacks",
   "goal": "Phân biệt chuẩn và cơ chế bảo mật Wi-Fi, biết các kiểu tấn công không dây.",
   "map": [
    [
     "Chuẩn và bảo mật",
     [
      "802.11a/b/g/n/ac/ax (Wi-Fi 6/6E), 802.11be (Wi-Fi 7)",
      "WEP (RC4, IV 24 bit, hỏng)",
      "WPA (TKIP), WPA2 (AES-CCMP)",
      "WPA3: SAE, chống dò offline",
      "Personal (PSK) và Enterprise (802.1X, RADIUS)"
     ]
    ],
    [
     "Tấn công",
     [
      "Bắt 4-way handshake, bẻ PSK offline",
      "Deauthentication",
      "Evil twin, rogue AP",
      "KRACK, WPS PIN brute force",
      "Bluetooth: bluejacking, bluesnarfing, bluebugging"
     ]
    ],
    [
     "Công cụ",
     [
      "Aircrack-ng: airmon, airodump, aireplay",
      "Kismet",
      "Wifite",
      "hcxtools + Hashcat"
     ]
    ],
    [
     "Phòng chống",
     [
      "WPA3 hoặc WPA2-Enterprise",
      "Tắt WPS",
      "WIDS/WIPS phát hiện rogue AP",
      "Mật khẩu dài, tách mạng khách"
     ]
    ]
   ],
   "keys": [
    "WPA3 SAE",
    "4-way handshake",
    "Evil twin",
    "Deauth",
    "KRACK",
    "Bluesnarfing"
   ],
   "practice": [
    "Chỉ trên Wi-Fi lab của bạn: bắt handshake với airodump-ng và bẻ bằng wordlist."
   ],
   "refs": [
    [
     "Aircrack-ng docs",
     "https://www.aircrack-ng.org/documentation.html"
    ],
    [
     "Wi-Fi Alliance: Security",
     "https://www.wi-fi.org/discover-wi-fi/security"
    ],
    [
     "NIST SP 800-153: WLAN",
     "https://csrc.nist.gov/pubs/sp/800/153/final"
    ]
   ]
  },
  "17": {
   "vi": "Tấn công Android và iOS",
   "en": "Android and iOS Attacks",
   "goal": "Biết rủi ro trên Android, iOS và cách quản lý thiết bị di động trong tổ chức.",
   "map": [
    [
     "Rủi ro",
     [
      "OWASP Mobile Top 10",
      "App giả, sideloading",
      "Lưu dữ liệu không mã hóa",
      "Giao tiếp không an toàn, không pin chứng chỉ"
     ]
    ],
    [
     "Android",
     [
      "Root, bootloader",
      "APK, AndroidManifest, permission",
      "ADB, Frida, apktool, MobSF",
      "Mã độc ngân hàng, SMS"
     ]
    ],
    [
     "iOS",
     [
      "Jailbreak: tethered, untethered, semi",
      "Sandbox, code signing",
      "Pegasus, zero-click"
     ]
    ],
    [
     "Quản lý",
     [
      "MDM/EMM, BYOD",
      "Containerization tách dữ liệu công việc",
      "Xóa từ xa, khóa thiết bị",
      "Chỉ cài app từ store chính thức"
     ]
    ]
   ],
   "keys": [
    "OWASP Mobile Top 10",
    "Root vs jailbreak",
    "Sideloading",
    "MDM",
    "Certificate pinning"
   ],
   "practice": [
    "Phân tích tĩnh một APK mẫu (ví dụ InsecureBankv2) bằng MobSF."
   ],
   "refs": [
    [
     "OWASP Mobile Top 10",
     "https://owasp.org/www-project-mobile-top-10/"
    ],
    [
     "OWASP MASTG",
     "https://mas.owasp.org/MASTG/"
    ],
    [
     "MobSF (GitHub)",
     "https://github.com/MobSF/Mobile-Security-Framework-MobSF"
    ]
   ]
  },
  "18": {
   "vi": "Tấn công thiết bị thông minh và hệ thống công nghiệp",
   "en": "Smart Device and Industrial System Attacks",
   "goal": "Hiểu kiến trúc IoT, hệ thống điều khiển công nghiệp và các rủi ro đặc thù.",
   "map": [
    [
     "IoT",
     [
      "Kiến trúc: thiết bị, gateway, cloud, app",
      "Giao thức: MQTT, CoAP, Zigbee, BLE, LoRaWAN",
      "OWASP IoT Top 10: mật khẩu mặc định, firmware không cập nhật",
      "Mirai botnet"
     ]
    ],
    [
     "OT/ICS",
     [
      "SCADA, DCS, PLC, RTU, HMI",
      "Mô hình Purdue (các level 0–5)",
      "Giao thức: Modbus, DNP3, S7, BACnet (ít/không xác thực)",
      "Stuxnet, Industroyer, Triton"
     ]
    ],
    [
     "Tấn công",
     [
      "Shodan tìm thiết bị lộ",
      "Sniff, replay lệnh",
      "Firmware: binwalk, trích xuất mật khẩu",
      "Side-channel, JTAG/UART"
     ]
    ],
    [
     "Phòng chống",
     [
      "Đổi mật khẩu mặc định, cập nhật firmware",
      "Tách mạng IT/OT, DMZ công nghiệp",
      "Giám sát thụ động cho OT",
      "IEC 62443"
     ]
    ]
   ],
   "keys": [
    "MQTT",
    "Modbus",
    "Purdue model",
    "PLC/HMI/SCADA",
    "Mirai",
    "IEC 62443"
   ],
   "practice": [
    "Dùng binwalk trích xuất một firmware mẫu và tìm file cấu hình."
   ],
   "refs": [
    [
     "OWASP IoT Project",
     "https://owasp.org/www-project-internet-of-things/"
    ],
    [
     "CISA: ICS",
     "https://www.cisa.gov/topics/industrial-control-systems"
    ],
    [
     "MITRE ATT&CK for ICS",
     "https://attack.mitre.org/matrices/ics/"
    ],
    [
     "NIST SP 800-82 r3: OT Security",
     "https://csrc.nist.gov/pubs/sp/800/82/r3/final"
    ]
   ]
  },
  "19": {
   "vi": "Tấn công cloud và container",
   "en": "Cloud and Container Attacks",
   "goal": "Nắm mô hình cloud, trách nhiệm chung và các tấn công thường gặp trên cloud, container.",
   "map": [
    [
     "Mô hình",
     [
      "IaaS, PaaS, SaaS, FaaS (serverless)",
      "Public, private, hybrid, community, multi-cloud",
      "Mô hình trách nhiệm chung",
      "NIST SP 800-145"
     ]
    ],
    [
     "Container",
     [
      "Docker, Kubernetes",
      "Image lỗi thời, chạy quyền root",
      "Lộ Docker socket, K8s API",
      "Container escape"
     ]
    ],
    [
     "Tấn công",
     [
      "Bucket S3/Blob để public",
      "Lộ access key trong code",
      "Metadata service (169.254.169.254) qua SSRF",
      "Cryptojacking, account hijacking",
      "Lạm dụng IAM quá rộng"
     ]
    ],
    [
     "Phòng chống",
     [
      "IAM least privilege, MFA",
      "CSPM, CWPP, CASB",
      "Mã hóa, quản lý khóa (KMS)",
      "Logging: CloudTrail, CIS Benchmarks"
     ]
    ]
   ],
   "keys": [
    "Shared responsibility",
    "IaaS/PaaS/SaaS",
    "S3 misconfiguration",
    "Metadata service",
    "Container escape",
    "CASB"
   ],
   "practice": [
    "Làm flaws.cloud (thử thách AWS miễn phí, hợp pháp).",
    "Quét một image Docker bằng Trivy."
   ],
   "refs": [
    [
     "flaws.cloud",
     "http://flaws.cloud/"
    ],
    [
     "CSA Cloud Controls Matrix",
     "https://cloudsecurityalliance.org/research/cloud-controls-matrix"
    ],
    [
     "NIST SP 800-145: Định nghĩa cloud",
     "https://csrc.nist.gov/pubs/sp/800/145/final"
    ],
    [
     "Trivy",
     "https://trivy.dev/"
    ]
   ]
  },
  "20": {
   "vi": "Mật mã ứng dụng và các điểm yếu",
   "en": "Applied Cryptography and Its Failures",
   "goal": "Chọn đúng thuật toán, hiểu PKI và nhận diện các tấn công mật mã.",
   "map": [
    [
     "Đối xứng",
     [
      "AES (128/192/256), DES, 3DES",
      "Blowfish, Twofish, RC4 (hỏng)",
      "Chế độ: ECB (lộ mẫu), CBC, GCM"
     ]
    ],
    [
     "Bất đối xứng",
     [
      "RSA, ECC, Diffie-Hellman",
      "Ký bằng private key, kiểm bằng public key",
      "Mã hóa bằng public key của người nhận",
      "PKI: CA, CRL, OCSP, X.509"
     ]
    ],
    [
     "Băm",
     [
      "MD5, SHA-1 (đã yếu)",
      "SHA-256, SHA-3",
      "HMAC",
      "Lưu mật khẩu: bcrypt, scrypt, Argon2 + salt"
     ]
    ],
    [
     "Tấn công",
     [
      "Brute force, dictionary",
      "Collision, birthday attack",
      "Known/chosen plaintext",
      "Side-channel, downgrade (POODLE)",
      "Mật mã hậu lượng tử (PQC)"
     ]
    ]
   ],
   "keys": [
    "AES",
    "RSA",
    "Diffie-Hellman",
    "Digital signature",
    "PKI",
    "Birthday attack",
    "bcrypt/Argon2"
   ],
   "practice": [
    "Tạo cặp khóa, ký và kiểm chữ ký bằng OpenSSL hoặc GPG.",
    "Thử CyberChef: mã hóa/giải mã AES, tính SHA-256."
   ],
   "refs": [
    [
     "CyberChef",
     "https://gchq.github.io/CyberChef/"
    ],
    [
     "OWASP Cryptographic Storage Cheat Sheet",
     "https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html"
    ],
    [
     "NIST: Post-Quantum Cryptography",
     "https://csrc.nist.gov/projects/post-quantum-cryptography"
    ]
   ]
  },
  "21": {
   "vi": "AI cho người kiểm thử và tấn công vào AI",
   "en": "AI for Testers and Attacks on AI",
   "goal": "Nhận diện rủi ro của ứng dụng LLM, agent và RAG theo OWASP LLM Top 10, biết kiểm thử AI có ủy quyền và dùng AI hỗ trợ pentest đúng cách.",
   "map": [
    [
     "Tấn công vào đầu vào",
     [
      "Prompt injection trực tiếp: lệnh của người dùng ghi đè chỉ dẫn hệ thống",
      "Indirect prompt injection: chỉ dẫn giấu trong web, email, tài liệu mà mô hình đọc",
      "Jailbreak: vượt chính sách nội dung",
      "System prompt leakage: lộ chỉ dẫn hệ thống, khóa bí mật nhét trong prompt"
     ]
    ],
    [
     "Dữ liệu và mô hình",
     [
      "Sensitive information disclosure: mô hình trả về dữ liệu nhạy cảm",
      "Data poisoning: dữ liệu huấn luyện, fine-tune bị cài cắm",
      "Model extraction: sao chép mô hình qua truy vấn hàng loạt",
      "Model supply chain: model, thư viện, dataset bên ngoài",
      "Vector/embedding: lộ dữ liệu, embedding inversion, RAG thiếu phân quyền"
     ]
    ],
    [
     "Agent và công cụ",
     [
      "Excessive agency: agent có nhiều quyền hoặc tự quyết hơn cần thiết",
      "Improper output handling: đưa đầu ra mô hình thẳng vào SQL, shell, HTML",
      "Kiểm tra tham số tool theo schema, MCP và ranh giới tin cậy",
      "Human approval cho hành động rủi ro, danh tính riêng cho agent",
      "Unbounded consumption: cạn tài nguyên, chi phí"
     ]
    ],
    [
     "Phòng thủ và dùng AI đúng cách",
     [
      "Guardrails lọc đầu vào, đầu ra; least privilege cho tool, agent và RAG",
      "AI red teaming có ủy quyền, regression test sau mỗi thay đổi; log bảo vệ quyền riêng tư",
      "AI hỗ trợ pentest: tóm tắt OSINT, đọc kết quả quét, viết script; luôn kiểm chứng vì AI có thể bịa",
      "Không đưa dữ liệu khách hàng vào dịch vụ AI chưa được phép",
      "Kẻ tấn công dùng AI: phishing cá nhân hóa, deepfake, tự động hóa trinh sát"
     ]
    ]
   ],
   "keys": [
    "Prompt injection",
    "Indirect prompt injection",
    "Jailbreak",
    "System prompt leakage",
    "Excessive agency",
    "Data poisoning",
    "Model extraction",
    "RAG authorization",
    "Guardrails",
    "OWASP LLM Top 10"
   ],
   "practice": [
    "Làm các cấp của Gandalf (Lakera) để hiểu prompt injection và cách phòng.",
    "Đọc OWASP Top 10 for LLM Applications, với mỗi mục ghi một ví dụ và một biện pháp.",
    "Luyện 100 câu M21 ở mục Thi thử, chế độ Luyện."
   ],
   "refs": [
    [
     "OWASP Top 10 for LLM Applications",
     "https://genai.owasp.org/llm-top-10/"
    ],
    [
     "MITRE ATLAS",
     "https://atlas.mitre.org/"
    ],
    [
     "NIST AI RMF",
     "https://www.nist.gov/itl/ai-risk-management-framework"
    ],
    [
     "Gandalf: luyện prompt injection",
     "https://gandalf.lakera.ai/"
    ]
   ]
  }
 },
 "appendix": {
  "A": {
   "vi": "Linux, mạng và công cụ nền tảng",
   "goal": "Nền tảng để theo kịp mọi module: dòng lệnh Linux, mạng TCP/IP, môi trường lab.",
   "map": [
    [
     "Linux",
     [
      "ls, cd, cat, grep, find, chmod, sudo",
      "Quyền rwx, SUID",
      "Kali Linux, Parrot OS",
      "Bash cơ bản, pipe, redirect"
     ]
    ],
    [
     "Mạng",
     [
      "OSI và TCP/IP",
      "IPv4, CIDR, subnet",
      "Cổng: 21, 22, 23, 25, 53, 80, 110, 139, 143, 161, 389, 443, 445, 3306, 3389"
     ]
    ],
    [
     "Lab",
     [
      "VirtualBox/VMware, mạng host-only",
      "Metasploitable 2, DVWA, Juice Shop",
      "TryHackMe, Hack The Box",
      "Không bao giờ quét hệ thống không được phép"
     ]
    ]
   ],
   "keys": [
    "OSI",
    "CIDR",
    "Cổng dịch vụ",
    "Host-only network"
   ],
   "refs": [
    [
     "OverTheWire: Bandit (học dòng lệnh)",
     "https://overthewire.org/wargames/bandit/"
    ],
    [
     "Kali Linux Docs",
     "https://www.kali.org/docs/"
    ],
    [
     "Metasploitable 2",
     "https://docs.rapid7.com/metasploit/metasploitable-2/"
    ]
   ]
  },
  "B": {
   "vi": "Pháp lý, phạm vi và báo cáo pentest",
   "goal": "Làm đúng luật và tạo ra báo cáo có giá trị cho khách hàng.",
   "map": [
    [
     "Trước khi làm",
     [
      "Hợp đồng, NDA",
      "Scope, Rules of Engagement, thời gian",
      "Văn bản ủy quyền có chữ ký",
      "Black, white, gray box"
     ]
    ],
    [
     "Trong khi làm",
     [
      "Ghi nhật ký mọi lệnh",
      "Dừng khi gặp dữ liệu nhạy cảm",
      "Báo ngay lỗ hổng nghiêm trọng"
     ]
    ],
    [
     "Báo cáo",
     [
      "Tóm tắt cho lãnh đạo",
      "Phát hiện: mô tả, bằng chứng, CVSS, khắc phục",
      "Phụ lục kỹ thuật",
      "Quét lại sau khi vá"
     ]
    ]
   ],
   "keys": [
    "Scope",
    "RoE",
    "Black/white/gray box",
    "Executive summary"
   ],
   "refs": [
    [
     "PTES: Penetration Testing Execution Standard",
     "http://www.pentest-standard.org/"
    ],
    [
     "NIST SP 800-115",
     "https://csrc.nist.gov/pubs/sp/800/115/final"
    ]
   ]
  },
  "C": {
   "vi": "AI trong ethical hacking",
   "goal": "AI xuất hiện trong mọi giai đoạn tấn công và phòng thủ. Biết dùng AI hợp lý và hiểu rủi ro của chính AI.",
   "map": [
    [
     "AI hỗ trợ người kiểm thử",
     [
      "Tóm tắt OSINT, viết script, đọc kết quả quét",
      "Gợi ý payload, giải thích lỗ hổng",
      "Soạn báo cáo nhanh hơn",
      "Luôn kiểm chứng: AI có thể bịa"
     ]
    ],
    [
     "Kẻ tấn công dùng AI",
     [
      "Phishing cá nhân hóa, deepfake",
      "Tạo biến thể mã độc",
      "Tự động hóa trinh sát"
     ]
    ],
    [
     "Tấn công vào AI",
     [
      "Prompt injection (trực tiếp, gián tiếp)",
      "Data poisoning, model theft",
      "Lộ dữ liệu qua LLM",
      "OWASP Top 10 for LLM Applications"
     ]
    ]
   ],
   "keys": [
    "Prompt injection",
    "Deepfake",
    "Data poisoning",
    "OWASP LLM Top 10"
   ],
   "refs": [
    [
     "OWASP Top 10 for LLM Applications",
     "https://genai.owasp.org/llm-top-10/"
    ],
    [
     "MITRE ATLAS",
     "https://atlas.mitre.org/"
    ],
    [
     "NIST AI RMF",
     "https://www.nist.gov/itl/ai-risk-management-framework"
    ]
   ]
  },
  "D": {
   "vi": "Luyện thi thực hành",
   "goal": "Rèn tốc độ và cách ghi chú cho các bài thi thực hành kéo dài nhiều giờ trên máy ảo.",
   "map": [
    [
     "Kỹ năng phải nhanh",
     [
      "Nmap đủ cờ, đọc kết quả",
      "Hydra, John, Hashcat",
      "sqlmap, Burp",
      "Wireshark lọc gói, tìm mật khẩu cleartext",
      "Steganography, giải mã file"
     ]
    ],
    [
     "Chiến thuật",
     [
      "Đọc hết đề, làm câu chắc trước",
      "Ghi chú IP, user, mật khẩu tìm được",
      "Lệnh hay dùng chép sẵn vào ghi chú"
     ]
    ],
    [
     "Luyện",
     [
      "Làm lại toàn bộ bài lab của khóa",
      "Phòng TryHackMe/HTB mức Easy",
      "Bấm giờ như thi thật"
     ]
    ]
   ],
   "keys": [
    "Nmap",
    "Hydra",
    "sqlmap",
    "Wireshark",
    "Steganography"
   ],
   "refs": [
    [
     "TryHackMe",
     "https://tryhackme.com/"
    ],
    [
     "Hack The Box Academy",
     "https://academy.hackthebox.com/"
    ]
   ]
  }
 },
 "community": [
  {
   "name": "PortSwigger Web Security Academy",
   "url": "https://portswigger.net/web-security",
   "note": "Lab web miễn phí, tốt nhất cho module 13–15."
  },
  {
   "name": "TryHackMe và Hack The Box",
   "url": "https://tryhackme.com/",
   "note": "Phòng lab hợp pháp để luyện quét, khai thác, leo thang."
  },
  {
   "name": "HackTricks",
   "url": "https://book.hacktricks.wiki/",
   "note": "Sổ tay kỹ thuật pentest theo dịch vụ và hệ điều hành."
  },
  {
   "name": "OWASP Cheat Sheet Series",
   "url": "https://cheatsheetseries.owasp.org/",
   "note": "Cách phòng chống đúng cho từng lỗi; hợp để viết phần khắc phục trong báo cáo."
  },
  {
   "name": "MITRE ATT&CK",
   "url": "https://attack.mitre.org/",
   "note": "Ngôn ngữ chung để mô tả kỹ thuật tấn công."
  }
 ]
};
