
pipeline {
    agent any

    environment {
        DOCKER = 'C:\\Users\\khadd\\AppData\\Local\\Programs\\Docker\\Docker\\resources\\bin\\docker.exe'
        IMAGE = 'chkobba'
    }

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    stages {

        stage('1. Checkout GitHub') {
            steps {
                checkout scm
                bat 'git status'
                bat 'if not exist artifacts mkdir artifacts'
            }
        }

        stage('2. Check Environment') {
            steps {
                bat '"%DOCKER%" version'
                bat 'node --version'
                bat 'npm --version'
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
                bat '''
                    "%DOCKER%" run -d --name chkobba-test -p 8091:80 %IMAGE%-node22-%BUILD_NUMBER%
                '''
            }
        }

        stage('5. Smoke Tests') {
            steps {
                bat '''
                    set "APP_URL=http://localhost:8091"
                    node scripts\\smoke-test.js > artifacts\\smoke-test-result.txt 2>&1
                '''
            }
        }

        stage('6. Archive Artifacts') {
            steps {
                bat '''
                    echo CHKOBBA Pipeline 3 > artifacts\\pipeline-report.txt
                    echo Build %BUILD_NUMBER% >> artifacts\\pipeline-report.txt
                '''

                archiveArtifacts artifacts: 'artifacts/**/*', fingerprint: true
            }
        }

        stage('7. Publish Versioned Docker Image') {
            when {
                buildingTag()
            }

            steps {
                script {
                    if (!(env.TAG_NAME ==~ /^v\d+\.\d+\.\d+$/)) {
                        error('Invalid release tag. Expected vX.Y.Z')
                    }

                    withCredentials([
                        usernamePassword(
                            credentialsId: 'dockerhub-creds',
                            usernameVariable: 'DOCKER_USER',
                            passwordVariable: 'DOCKER_TOKEN'
                        )
                    ]) {
                        bat '''
                            echo %DOCKER_TOKEN% | "%DOCKER%" login -u %DOCKER_USER% --password-stdin

                            "%DOCKER%" tag %IMAGE%-node22-%BUILD_NUMBER% %DOCKER_USER%/%IMAGE%:%TAG_NAME%

                            "%DOCKER%" push %DOCKER_USER%/%IMAGE%:%TAG_NAME%

                            "%DOCKER%" logout
                        '''
                    }
                }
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
            echo 'CHKOBBA Pipeline 3 completed successfully!'
        }

        failure {
            echo 'Pipeline failed. Check the Jenkins console output.'
        }
    }
}
