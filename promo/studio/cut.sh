# the short one for the start of the game: from the silence to the word
A=6.72; D=4.1; O=/home/claude/wt/intro/assets/intro
F="fade=t=in:st=0:d=0.12,fade=t=out:st=3.75:d=0.35"; AF="afade=t=in:st=0:d=0.05,afade=t=out:st=3.3:d=0.8,volume=-3dB"
ffmpeg -y -loglevel error -ss $A -t $D -i pic.mp4 -ss $A -t $D -i mix.wav -map 0:v -map 1:a -vf "$F" -af "$AF" -c:v libvpx-vp9 -b:v 0 -crf 30 -row-mt 1 -cpu-used 3 -threads 2 -pix_fmt yuv420p -c:a libopus -b:a 128k $O/tenger.webm
ffmpeg -y -loglevel error -ss $A -t $D -i pic.mp4 -ss $A -t $D -i mix.wav -map 0:v -map 1:a -vf "$F" -af "$AF" -c:v libx264 -crf 20 -maxrate 9000k -bufsize 9000k -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart $O/tenger.mp4
ls -la $O; ffprobe -v error -show_entries stream=codec_name,duration -of csv $O/tenger.mp4
