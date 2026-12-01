#!/bin/bash
#
#
PROJECT=bookmark-frontend
PROFILE=linux
HOME_DIR=/home/andold
INSTALL_SCRIPT_FILE_NAME=install-$PROJECT-$PROFILE.sh
DEPLOY_SCRIPT_FILE_NAME=deploy-$PROJECT-$PROFILE.sh
SOURCE_DIR=$HOME_DIR/src/github/$PROJECT
#DEPLOY_DIR=$HOME_DIR/deploy/apache2
DEPLOY_DIR=$(pwd)
#
#
# 색상 (ANSI escape code)
#
INFO='\033[36m'
SUCCESS='\033[32m'
WARN='\033[33m'
ERR='\033[31m'
RESET='\033[0m'
#
# 라인 맨 앞에 색상으로 시각을 표시한다. 사용법: log [색상] 메시지...
#
function	log	{
	local color=$INFO
	case "$1" in
		"$INFO"|"$SUCCESS"|"$WARN"|"$ERR") color=$1; shift ;;
	esac
	printf "${color}[%s]${RESET} %s\n" "$(date '+%Y-%m-%d %H:%M:%S')" "$*"
}
#
#
log "$PROJECT $PROFILE $DEPLOY_SCRIPT_FILE_NAME $SOURCE_DIR $DEPLOY_DIR"
#
#
# copy install script file
#
log "copy $INSTALL_SCRIPT_FILE_NAME $DEPLOY_DIR"
cp $SOURCE_DIR/$INSTALL_SCRIPT_FILE_NAME $DEPLOY_DIR
chmod a+x $DEPLOY_DIR/$INSTALL_SCRIPT_FILE_NAME
#
#
# copy build
#
log "delete files $DEPLOY_DIR/doc_base/identified/bookmark"
rm -fr $DEPLOY_DIR/doc_base/identified/bookmark/*
log "deploy new files $SOURCE_DIR/build"
cp -fr $SOURCE_DIR/build/* $DEPLOY_DIR/doc_base/identified/bookmark/
#
#
# apache2 재시작
#
log "apache2 restart"
sudo apachectl restart
#
#
#
#
log "status"
jps
sudo apachectl status
#
log "$SUCCESS" "deploy done $PROJECT $PROFILE"
#
