
pipeline {
    agent any

    parameters {
        string(
            name: 'TAG_NAME',
            defaultValue: '',
            description: 'Optional manual release tag (vX.Y.Z). Leave empty for automatic detection.'
        )
    }

    triggers {
        cron('H/5 * * * *')
    }

    environment {
        DOCKER = 'C:\\Users\\khadd\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe'
        IMAGE = 'chkobba'
    }

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    stages {

        stage('0. Detect New Release') {
            steps {
                script {
                    checkout scm
                    bat 'git fetch --force --tags origin'

                    def selectedTag = params.TAG_NAME?.trim()

                    if (selectedTag) {
                        if (!(selectedTag ==~ /^v\d+\.\d+\.\d+$/)) {
                            error('Invalid tag. Expected format: vX.Y.Z')
                        }

                        echo "Manual release selected: ${selectedTag}"

                    } else {
                        def tagOutput = bat(
                            script: '@git tag --list "v*" --sort=-v:refname',
                            returnStdout: true
                        ).trim()

                        selectedTag = ''

                        for (String tag : tagOutput.readLines()) {
                            if (tag ==~ /^v\d+\.\d+\.\d+$/) {
                                selectedTag = tag
                                break
                            }
                        }

                        if (!selectedTag) {
                            echo 'No valid release tags found.'
                            currentBuild.description = 'No release'
                        } else {
                            def previousTag = currentBuild.previousSuccessfulBuild?.description

                            if (previousTag == "Release: ${selectedTag}") {
                                echo "No new release. ${selectedTag} was already built."
                                currentBuild.description = 'No new release'
                                selectedTag = ''
                            } else {
                                echo "New release detected: ${selectedTag}"
                            }
                        }
                    }

                    if (selectedTag) {
                        currentBuild.description = "Release: ${selectedTag}"
                        echo "Selected release: ${selectedTag}"
                    }
                }
            }
        }

        stage('1. Checkout Versioned Tag') {
            when {
                expression { currentBuild.description?.startsWith('Release: ') }
            }
            steps {
                script {
                    def releaseTag = currentBuild.description.replaceFirst('^Release: ', '')
                    bat "git checkout --force \"refs/tags/${releaseTag}\""
                }

                bat 'if not exist artifacts mkdir artifacts'
                bat 'git rev-parse HEAD > artifacts\\source-commit.txt'
            }
        }

        stage('2. Check Environment') {
            when {
                expression { currentBuild.description?.startsWith('Release: ') }
            }
            steps {
                bat '"%DOCKER%" version'
                bat 'node --version'
                bat 'npm --version'
                bat 'git status'
            }
        }

        stage('3. Parallel Builds') {
            when {
                expression { currentBuild.description?.startsWith('Release: ') }
            }
            parallel {
                stage('Build Node 20') {
                    steps {
                        bat '''
                            "%DOCKER%" build --build-arg NODE_VERSION=20 -t %IMAGE%-node20-%BUILD_NUMBER% . > artifacts\\docker-build-node20.log 2>&1
                            set "RESULT=%ERRORLEVEL%"
                            type artifacts\\docker-build-node20.log
                            exit /b %RESULT%
                        '''
                    }
                }

                stage('Build Node 22') {
                    steps {
                        bat '''
                            "%DOCKER%" build --build-arg NODE_VERSION=22 -t %IMAGE%-node22-%BUILD_NUMBER% . > artifacts\\docker-build-node22.log 2>&1
                            set "RESULT=%ERRORLEVEL%"
                            type artifacts\\docker-build-node22.log
                            exit /b %RESULT%
                        '''
                    }
                }
            }
        }

        stage('4. Run Docker Container') {
            when {
                expression { currentBuild.description?.startsWith('Release: ') }
            }
            steps {
                bat '"%DOCKER%" run -d --name chkobba-test -p 8091:80 %IMAGE%-node22-%BUILD_NUMBER%'
            }
        }

        stage('5. Smoke Tests') {
            when {
                expression { currentBuild.description?.startsWith('Release: ') }
            }
            steps {
                bat '''
                    set "APP_URL=http://localhost:8091"
                    node scripts\\smoke-test.js > artifacts\\smoke-test-result.txt 2>&1
                    set "RESULT=%ERRORLEVEL%"
                    type artifacts\\smoke-test-result.txt
                    exit /b %RESULT%
                '''
            }
        }

        stage('6. Archive Artifacts') {
            when {
                expression { currentBuild.description?.startsWith('Release: ') }
            }
            steps {
                script {
                    def releaseTag = currentBuild.description.replaceFirst('^Release: ', '')
                    bat """
                        echo CHKOBBA Pipeline 3 > artifacts\\pipeline-report.txt
                        echo Release tag: ${releaseTag} >> artifacts\\pipeline-report.txt
                        echo Build: %BUILD_NUMBER% >> artifacts\\pipeline-report.txt
                        echo Node 20 and Node 22 parallel builds: PASSED >> artifacts\\pipeline-report.txt
                        echo Smoke test: PASSED >> artifacts\\pipeline-report.txt
                        git rev-parse HEAD >> artifacts\\pipeline-report.txt
                    """
                }

                archiveArtifacts artifacts: 'artifacts/**, dist/**', fingerprint: true
            }
        }
    }

    post {
        always {
            bat '''
                "%DOCKER%" rm -f chkobba-test 2>NUL
                exit /b 0
            '''
        }

        success {
            echo 'CHKOBBA versioned Pipeline 3 completed successfully!'
        }

        failure {
            echo 'Versioned pipeline failed. Check the Jenkins console output.'
        }
    }
}
