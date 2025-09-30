# 리파지토리 복제 방법

``` bash
# 1) 원본 저장소 클론
git clone https://github.com/USERNAME/REPO.git

cd REPO

# 2) 원격 제거 (fork 효과 내기)
git remote remove origin

# 3) 새 저장소 연결 (GitHub에서 미리 빈 저장소 생성)
git remote add origin https://github.com/USERNAME/NEW_REPO.git

# 4) 푸시
git push -u origin main
```
