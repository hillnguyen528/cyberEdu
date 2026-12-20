# Gotenberg (LibreOffice) + font hay dùng trong slide bài giảng, để bản PDF giống PowerPoint.
# Arial/Times/Courier đã có bản thay tương đương kích thước (Liberation). Tất cả font dưới đây là SIL OFL.
FROM gotenberg/gotenberg:8
USER root
RUN apt-get update && apt-get install -y --no-install-recommends fonts-inter fonts-jetbrains-mono fonts-roboto fonts-open-sans \
 && rm -rf /var/lib/apt/lists/*
ADD https://github.com/google/fonts/raw/main/ofl/bevietnampro/BeVietnamPro-Regular.ttf \
    https://github.com/google/fonts/raw/main/ofl/bevietnampro/BeVietnamPro-Medium.ttf \
    https://github.com/google/fonts/raw/main/ofl/bevietnampro/BeVietnamPro-SemiBold.ttf \
    https://github.com/google/fonts/raw/main/ofl/bevietnampro/BeVietnamPro-Bold.ttf \
    https://github.com/google/fonts/raw/main/ofl/bevietnampro/BeVietnamPro-ExtraBold.ttf \
    https://github.com/google/fonts/raw/main/ofl/bevietnampro/BeVietnamPro-Italic.ttf \
    /usr/share/fonts/truetype/bevietnampro/
RUN chmod 644 /usr/share/fonts/truetype/bevietnampro/* && fc-cache -f
USER gotenberg
