@echo off
if exist "C:\Users\dharun\apache-maven-3.9.9\bin\mvn.cmd" (
    "C:\Users\dharun\apache-maven-3.9.9\bin\mvn.cmd" %*
) else (
    mvn %*
)
