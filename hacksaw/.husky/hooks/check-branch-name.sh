#!/usr/bin/env bash
branch="$(git rev-parse --abbrev-ref HEAD)"

regex='(^(fix|feat|ci)\/[A-Za-z]+\/[0-9A-Za-z\-]+_[0-9A-Za-z\-]+$|^release\/v\d+\.\d+\.\d+$|^proposed\/[0-9A-Za-z\-]+)'

message="Branch names must match naming conventions: '(fix|feat|ci)/{name}/{ticket-id}_{a-brief-description}' "

if [[ ! $branch =~ $regex ]]; then
    printf "$message"
    exit 1
fi

exit 0