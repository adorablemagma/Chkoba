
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
        RUN_RELEASE = 'false'
        RELEASE_TAG = ''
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

                    def manualTag = params.TAG_NAME?.trim()
                    def selectedTag = ''

                    if (manualTag) {
                        if (!(manualTag ==~ /^v\d+\.\d+\.\d+$/)) {
                            error('Invalid tag. Expected format: vX.Y.Z')
                        }

                        selectedTag = manualTag
                        echo "Manual release selected: ${selectedTag}"

                    } else {
                        def tags = bat(
                            script: '@git tag --list "v*"',
                            returnStdout: true
                        ).trim().readLines().findAll {
                            it ==~ /^v\d+\.\d+\.\d+$/
                        }

                        if (tags.isEmpty()) {
                            echo 'No valid release tags found.'
                            currentBuild.result = 'NOT_BUILT'
                        } else {
                            tags.sort { a, b ->
                                def va = a.substring(1).split('\\.').collect { it as Integer }
                                def vb = b.substring(1).split('\\.').collect { it as Integer }

                                (va[0] <=> vb[0]) ?:
                                (va[1] <=> vb[1]) ?:
                                (va[2] <=> vb[2])
                            }

                            selectedTag = tags.last()

                            def previousTag = currentBuild.previousSuccessfulBuild?.description
                            previousTag = previousTag?.replace('Release: ', '')

                            if (selectedTag == previousTag) {
                                echo "No new release. ${selectedTag} was already built."
                                currentBuild.result = 'NOT_BUILT'
                            } else {
                                echo "New release detected: ${selectedTag}"
                            }
                        }
                    }

                    if (selectedTag) {
                        env.RELEASE_TAG = selectedTag
                        env.RUN_RELEASE = 'true'
                    }
                }
            }
        }

        stage('1. Checkout Versioned Tag') {
            when {
                expression { env.RUN_RELEASE == 'true' }
            }
            steps {
                bat 'git checkout --force "refs/tags/%RELEASE_TAG%"'
                bat 'if not exist artifacts mkdir artifacts'
                bat 'git rev-parse HEAD > artifacts\\source-commit.txt'
            }
        }

        stage('2. Check Environment') {
            when {
                expression { env.RUN_RELEASE == 'true' }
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
                expression { env.RUN_RELEASE == 'true' }
            }
            parallel {
                stage('Build Node 20') {
                    steps {
                        bat '"%DOCKER%" build --build-arg NODE_VERSION=20 -t %IMAGE%-node20-%BUILD_NUMBER% .'
                    }
                }

                stage('Build Node 22') {
                    steps {
                        bat '"%DOCKER%" build --build-arg NODE_VERSION=22 -t %IMAGE%-node22-%BUILD_NUMBER% .'
                    }
                }
            }
        }

        stage('4. Run Docker Container') {
            when {
                expression { env.RUN_RELEASE == 'true' }
            }
            steps {
                bat '"%DOCKER%" run -d --name chkobba-test -p 8091:80 %IMAGE%-node22-%BUILD_NUMBER%'
            }
        }

        stage('5. Smoke Tests') {
            when {
                expression { env.RUN_RELEASE == 'true' }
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
                expression { env.RUN_RELEASE == 'true' }
            }
            steps {
                bat '''
                    echo CHKOBBA Pipeline 3 > artifacts\\pipeline-report.txt
                    echo Release tag: %RELEASE_TAG% >> artifacts\\pipeline-report.txt
                    echo Build: %BUILD_NUMBER% >> artifacts\\pipeline-report.txt
                    git rev-parse HEAD >> artifacts\\pipeline-report.txt
                '''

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
            script {
                if (env.RUN_RELEASE == 'true') {
                    currentBuild.description = "Release: ${env.RELEASE_TAG}"
                    echo "CHKOBBA versioned Pipeline 3 completed successfully!"
                }
            }
        }

        failure {
            echo 'Versioned pipeline failed. Check the Jenkins console output.'
        }
    }
}
