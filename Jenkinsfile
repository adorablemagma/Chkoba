
pipeline {
    agent any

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

        stage('1. Checkout Versioned Tag') {
            steps {
                script {
                    if (!(params.TAG_NAME ==~ /^v\d+\.\d+\.\d+$/)) {
                        error('Invalid tag. Expected format: vX.Y.Z')
                    }
                }

                checkout scm

                bat 'git fetch --force --tags origin'

                bat 'git checkout --force "refs/tags/%TAG_NAME%"'

                bat 'if not exist artifacts mkdir artifacts'

                bat 'git rev-parse HEAD > artifacts\\source-commit.txt'
            }
        }

        stage('2. Check Environment') {
            steps {
                bat '"%DOCKER%" version'
                bat 'node --version'
                bat 'npm --version'
                bat 'git status'
            }
        }

        stage('3. Parallel Builds') {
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
            steps {
                bat '"%DOCKER%" run -d --name chkobba-test -p 8091:80 %IMAGE%-node22-%BUILD_NUMBER%'
            }
        }

        stage('5. Smoke Tests') {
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
            steps {
                bat '''
                    echo CHKOBBA Pipeline 3 > artifacts\\pipeline-report.txt
                    echo Release tag: %TAG_NAME% >> artifacts\\pipeline-report.txt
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
            echo 'CHKOBBA versioned Pipeline 3 completed successfully!'
        }

        failure {
            echo 'Versioned pipeline failed. Check the Jenkins console output.'
        }
    }
}
