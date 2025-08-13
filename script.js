// Main interactive functionality for the Knowledge Explorer

document.addEventListener('DOMContentLoaded', function() {
    // Initialize variables
    let exploredTopics = 0;
    let totalTopics = 3; // For the challenge
    let categories = ['technology', 'science', 'history', 'arts', 'nature', 'philosophy', 'economics', 'culinary'];
    
    // DOM elements
    const randomKnowledgeBtn = document.getElementById('randomKnowledge');
    const initialRandomBtn = document.getElementById('initialRandomBtn');
    const initialState = document.getElementById('initialState');
    const knowledgeDisplay = document.getElementById('knowledgeDisplay');
    const regionButtons = document.querySelectorAll('.region-btn');
    const knowledgeTitle = document.getElementById('knowledgeTitle');
    const knowledgeCategory = document.getElementById('knowledgeCategory');
    const knowledgeDescription = document.getElementById('knowledgeDescription');
    const knowledgeImage = document.getElementById('knowledgeImage');
    const knowledgeDate = document.getElementById('knowledgeDate');
    const relatedTopicsContainer = document.getElementById('relatedTopics');
    const challengeButton = document.getElementById('challengeButton');
    const challengeProgress = document.getElementById('challengeProgress');
    const challengeStatus = document.getElementById('challengeStatus');
    const knowledgeModal = document.getElementById('knowledgeModal');
    const closeModal = document.getElementById('closeModal');
    const chartContainer = document.getElementById('chartContainer');
    
    // Initialize functions
    // 增强UI互动效果 - 增加知识切换动画
    function displayKnowledgeWithAnimation(topic) {
        // 保存当前内容状态以便于淡出
        const currentContent = document.getElementById('knowledgeDisplay');
        const contentClone = currentContent.cloneNode(true);
        
        // 淡出当前内容
        currentContent.style.opacity = '0';
        currentContent.style.transform = 'translateY(10px)';
        currentContent.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        
        // 300ms后更新内容并淡入
        setTimeout(() => {
            // 更新知识内容
            initialState.classList.add('hidden');
            knowledgeDisplay.classList.remove('hidden');
            
            knowledgeTitle.textContent = topic.title;
            knowledgeCategory.textContent = topic.category;
            knowledgeDescription.textContent = topic.description;
            knowledgeImage.src = topic.imageUrl;
            knowledgeDate.textContent = topic.date;
            
            // 创建相关主题
            createRelatedTopics(topic.related);
            
            // 创建可视化图表
            createVisualization(topic.visualData);
            
            // 更新挑战进度
            if (!topic.explored) {
                topic.explored = true;
                exploredTopics = Math.min(exploredTopics + 1, totalTopics);
                updateChallengeProgress();
            }
            
            // 淡入新内容
            currentContent.style.opacity = '1';
            currentContent.style.transform = 'translateY(0)';
            
            // 添加有趣的通知提示
            if (!topic.isRandomlyGenerated) {
                showNotification("Knowledge unlocked!");
            } else {
                showNotification("Unique discovery generated just for you!");
            }
            
            // 如果是随机生成的知识，添加特别标记
            if (topic.isRandomlyGenerated) {
                const uniqueBadge = document.createElement('span');
                uniqueBadge.className = 'ml-2 px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium';
                uniqueBadge.textContent = 'Unique';
                knowledgeCategory.parentNode.appendChild(uniqueBadge);
            }
        }, 300);
    }
    
    function displayKnowledge(topic) {
        // Hide initial state and show knowledge content
        initialState.classList.add('hidden');
        knowledgeDisplay.classList.remove('hidden');
        
        // Update knowledge content
        knowledgeTitle.textContent = topic.title;
        knowledgeCategory.textContent = topic.category;
        knowledgeDescription.textContent = topic.description;
        knowledgeImage.src = topic.imageUrl;
        knowledgeDate.textContent = topic.date;
        
        // Create related topics
        createRelatedTopics(topic.related);
        
        // Create visualization chart
        createVisualization(topic.visualData);
        
        // Update challenge progress if this is a new topic
        if (!topic.explored) {
            topic.explored = true;
            exploredTopics = Math.min(exploredTopics + 1, totalTopics);
            updateChallengeProgress();
        }
    }
    
    // 增强随机性的getRandomTopic函数
    function getRandomTopic() {
        // 有20%的几率生成全新的随机知识
        if (Math.random() < 0.2) {
            return generateRandomKnowledge();
        }
        
        // 从现有知识库中随机选择
        const randomCategory = categories[Math.floor(Math.random() * categories.length)];
        const categoryTopics = knowledgeDatabase[randomCategory] || knowledgeDatabase['science']; // 默认回退到科学类
        return categoryTopics[Math.floor(Math.random() * categoryTopics.length)];
    }
    
    function createRelatedTopics(relatedTopics) {
        relatedTopicsContainer.innerHTML = '';
        
        relatedTopics.forEach(topic => {
            const topicCard = document.createElement('div');
            topicCard.className = 'related-topic-card bg-white border border-gray-100 rounded-lg p-4 hover:shadow-md transition-all';
            topicCard.innerHTML = `
                <div class="text-xs font-geist-mono text-gray-500 mb-2">${topic.category}</div>
                <h3 class="font-medium mb-2">${topic.title}</h3>
                <p class="text-sm text-gray-600 mb-3 line-clamp-2">${topic.summary}</p>
                <button class="explore-related text-blue-600 text-sm font-medium flex items-center gap-1">
                    <i data-lucide="external-link" class="w-4 h-4"></i>
                    Explore
                </button>
            `;
            
            topicCard.querySelector('.explore-related').addEventListener('click', () => {
                showTopicModal(topic);
            });
            
            relatedTopicsContainer.appendChild(topicCard);
        });
        
        // Reinitialize Lucide icons in the newly created elements
        lucide.createIcons();
    }
    
    // 修复 series 数据错误
    function createVisualization(data) {
        // Initialize ECharts instance
        const chart = echarts.init(chartContainer);
        
        // Set chart options based on data type
        let option;
        
        if (data.type === 'bar') {
            option = {
                tooltip: {
                    trigger: 'axis',
                    axisPointer: {
                        type: 'shadow'
                    }
                },
                grid: {
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true
                },
                xAxis: {
                    type: 'category',
                    data: data.labels,
                    axisLine: {
                        lineStyle: {
                            color: '#ddd'
                        }
                    },
                    axisLabel: {
                        color: '#666',
                        fontSize: 11
                    }
                },
                yAxis: {
                    type: 'value',
                    axisLine: {
                        show: false
                    },
                    axisLabel: {
                        color: '#666',
                        fontSize: 11
                    },
                    splitLine: {
                        lineStyle: {
                            color: '#f0f0f0'
                        }
                    }
                },
                series: [{
                    data: data.values,
                    type: 'bar',
                    barWidth: '60%',
                    itemStyle: {
                        color: '#3b82f6'
                    }
                }]
            };
        } else if (data.type === 'pie') {
            option = {
                tooltip: {
                    trigger: 'item'
                },
                legend: {
                    orient: 'horizontal',
                    bottom: 'bottom',
                    textStyle: {
                        color: '#666',
                        fontSize: 11
                    }
                },
                series: [
                    {
                        type: 'pie',
                        radius: ['40%', '70%'],
                        avoidLabelOverlap: false,
                        itemStyle: {
                            borderRadius: 4,
                            borderColor: '#fff',
                            borderWidth: 2
                        },
                        label: {
                            show: false
                        },
                        emphasis: {
                            label: {
                                show: true,
                                fontSize: 12,
                                fontWeight: 'bold'
                            }
                        },
                        labelLine: {
                            show: false
                        },
                        data: data.items
                    }
                ]
            };
        } else if (data.type === 'line') {
            option = {
                tooltip: {
                    trigger: 'axis'
                },
                grid: {
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true
                },
                xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: data.labels,
                    axisLine: {
                        lineStyle: {
                            color: '#ddd'
                        }
                    },
                    axisLabel: {
                        color: '#666',
                        fontSize: 11
                    }
                },
                yAxis: {
                    type: 'value',
                    axisLine: {
                        show: false
                    },
                    axisLabel: {
                        color: '#666',
                        fontSize: 11
                    },
                    splitLine: {
                        lineStyle: {
                            color: '#f0f0f0'
                        }
                    }
                },
                series: [{
                    data: data.values,
                    type: 'line',
                    smooth: true,
                    symbolSize: 6,
                    lineStyle: {
                        width: 3,
                        color: '#3b82f6'
                    },
                    itemStyle: {
                        color: '#3b82f6'
                    },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [{
                                offset: 0,
                                color: 'rgba(59, 130, 246, 0.3)'
                            }, {
                                offset: 1,
                                color: 'rgba(59, 130, 246, 0.0)'
                            }]
                        }
                    }
                }]
            };
        }
        
        // Apply options to chart
        chart.setOption(option);
        
        // Handle resize
        window.addEventListener('resize', () => {
            chart.resize();
        });
    }
    
    function updateChallengeProgress() {
        const progressPercent = (exploredTopics / totalTopics) * 100;
        challengeProgress.style.width = `${progressPercent}%`;
        challengeStatus.textContent = `${exploredTopics}/${totalTopics}`;
        
        if (exploredTopics === totalTopics) {
            challengeButton.innerHTML = `
                <i data-lucide="check" class="w-4 h-4"></i>
                Challenge completed!
            `;
            challengeButton.classList.remove('text-blue-600');
            challengeButton.classList.add('text-green-600');
            lucide.createIcons();
        }
    }
    
    function showTopicModal(topic) {
        const modalTitle = document.getElementById('modalTitle');
        const modalContent = document.getElementById('modalContent');
        
        modalTitle.textContent = topic.title;
        
        modalContent.innerHTML = `
            <div class="aspect-video bg-gray-100 rounded-lg overflow-hidden mb-4">
                <img src="${topic.imageUrl || topic.image}" alt="${topic.title}" class="w-full h-full object-cover">
            </div>
            <div class="flex gap-2 mb-4">
                <span class="px-2 py-1 bg-gray-100 rounded-full text-xs font-medium">${topic.category}</span>
                <span class="px-2 py-1 bg-gray-100 rounded-full text-xs font-medium font-geist-mono">${topic.date || 'Recent'}</span>
            </div>
            <p class="text-gray-700 mb-4">${topic.description || topic.summary}</p>
            
            <div class="border-t border-gray-100 pt-4 mt-4">
                <h3 class="text-sm font-medium mb-2">Key Facts</h3>
                <ul class="list-disc pl-5 text-sm text-gray-600 space-y-1">
                    ${(topic.facts || ['No additional facts available.']).map(fact => `<li>${fact}</li>`).join('')}
                </ul>
            </div>
            
            <div class="mt-4 pt-4 border-t border-gray-100">
                <button id="addToLibrary" class="bg-black text-white px-4 py-2 rounded-lg text-sm">Save to Library</button>
            </div>
        `;
        
        knowledgeModal.classList.add('active');
        knowledgeModal.classList.remove('hidden');
        
        // Add event listener to the save button
        const addToLibraryBtn = document.getElementById('addToLibrary');
        addToLibraryBtn.addEventListener('click', function() {
            this.innerHTML = '<i data-lucide="check" class="w-4 h-4 mr-1"></i> Saved to Library';
            this.classList.remove('bg-black');
            this.classList.add('bg-green-600');
            lucide.createIcons();
        });
    }
    
    // 添加通知提示功能
    function showNotification(message) {
        // 检查是否已有通知
        let notificationContainer = document.getElementById('notificationContainer');
        if (!notificationContainer) {
            notificationContainer = document.createElement('div');
            notificationContainer.id = 'notificationContainer';
            notificationContainer.className = 'fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3';
            document.body.appendChild(notificationContainer);
        }
        
        // 创建新通知
        const notification = document.createElement('div');
        notification.className = 'bg-black text-white px-4 py-3 rounded-lg shadow-lg transform translate-y-4 opacity-0 transition-all duration-300 flex items-center';
        notification.innerHTML = `
            <svg xmlns="http://www.w
w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <span>${message}</span>
        `;
        
        notificationContainer.appendChild(notification);
        
        // 显示通知
        setTimeout(() => {
            notification.style.transform = 'translate(0)';
            notification.style.opacity = '1';
        }, 100);
        
        // 隐藏并移除通知
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            notification.style.opacity = '0';
            
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
    
    // 添加互动的知识探索时间线
    function initKnowledgeTimeline() {
        // 创建时间线容器
        const timelineContainer = document.createElement('div');
        timelineContainer.className = 'mt-6 bg-white rounded-xl p-4 shadow-sm border border-gray-100 overflow-hidden';
        timelineContainer.innerHTML = `
            <h2 class="text-lg font-medium mb-4">Your Knowledge Journey</h2>
            <div class="relative">
                <div class="absolute left-4 h-full w-0.5 bg-gray-200"></div>
                <div id="journeyTimeline" class="pl-12 space-y-6"></div>
            </div>
        `;
        
        // 添加到主要内容后面
        const mainElement = document.querySelector('main');
        mainElement.appendChild(timelineContainer);
        
        // 创建添加时间线条目的函数
        window.addTimelineEntry = function(topic) {
            const timeline = document.getElementById('journeyTimeline');
            const entry = document.createElement('div');
            entry.className = 'relative animate-fadeIn';
            
            // 添加时间点标记
            const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            entry.innerHTML = `
                <div class="absolute -left-12 mt-1.5">
                    <div class="h-4 w-4 rounded-full bg-blue-600 ring-4 ring-white"></div>
                </div>
                <div class="text-xs text-gray-500 mb-1">${time}</div>
                <div class="p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <h3 class="font-medium text-blue-900">${topic.title}</h3>
                    <p class="text-sm text-blue-700 mt-1">${topic.category}</p>
                </div>
            `;
            
            // 添加到时间线顶部
            if (timeline.firstChild) {
                timeline.insertBefore(entry, timeline.firstChild);
            } else {
                timeline.appendChild(entry);
            }
            
            // 限制时间线条目数量为5个
            if (timeline.children.length > 5) {
                timeline.removeChild(timeline.lastChild);
            }
        };
        
        // 添加CSS动画
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .animate-fadeIn {
                animation: fadeIn 0.5s ease-out forwards;
            }
        `;
        document.head.appendChild(style);
    }
    
    // 添加键盘快捷键支持
    document.addEventListener('keydown', (e) => {
        // 按空格键随机获取知识
        if (e.code === 'Space' && !e.target.matches('input, textarea')) {
            e.preventDefault();
            randomKnowledgeBtn.click();
        }
        
        // 按ESC键关闭模态框
        if (e.code === 'Escape' && !knowledgeModal.classList.contains('hidden')) {
            closeModal.click();
        }
    });
    
    // 添加有趣的"今日提示"功能
    function addDailyTips() {
        const tips = [
            "Press Space bar to discover random knowledge!",
            "Click directly on the globe to explore without a specific category.",
            "Most interactive content is displayed when you click on 'Explore' links.",
            "Our knowledge database is updated daily with new discoveries.",
            "Save interesting findings with the 'Save to Library' button in detail view.",
            "Complete the daily challenge to enhance your learning experience."
        ];
        
        // 随机选择一个提示
        const randomTip = tips[Math.floor(Math.random() * tips.length)];
        
        // 创建提示元素
        const tipElement = document.createElement('div');
        tipElement.className = 'mt-4 bg-yellow-50 border border-yellow-100 rounded-lg p-3 flex items-start';
        tipElement.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-yellow-500 mt-0.5 mr-2 flex-shrink-0">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
            <div>
                <div class="text-xs font-medium text-yellow-800 mb-1">TODAY'S TIP</div>
                <p class="text-sm text-yellow-700">${randomTip}</p>
            </div>
        `;
        
        // 添加到知识内容区域
        const knowledgeContent = document.getElementById('knowledgeContent');
        knowledgeContent.prepend(tipElement);
        
        // 3秒后允许关闭提示
        setTimeout(() => {
            const closeButton = document.createElement('button');
            closeButton.className = 'ml-auto text-yellow-500 hover:text-yellow-700';
            closeButton.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            `;
            closeButton.addEventListener('click', () => {
                tipElement.remove();
            });
            
            tipElement.querySelector('div').prepend(closeButton);
        }, 3000);
    }
    
    // 初始化知识时间线
    initKnowledgeTimeline();
    
    // 修改随机知识按钮事件以使用新的动画函数和时间线
    randomKnowledgeBtn.addEventListener('click', () => {
        const randomTopic = getRandomTopic();
        displayKnowledgeWithAnimation(randomTopic);
        highlightRegion(randomTopic.category);
        addTimelineEntry(randomTopic);
    });
    
    initialRandomBtn.addEventListener('click', () => {
        randomKnowledgeBtn.click();
    });
    
    regionButtons.forEach(button => {
        button.addEventListener('click', () => {
            const category = button.dataset.region;
            const categoryTopics = knowledgeDatabase[category];
            const randomTopic = categoryTopics[Math.floor(Math.random() * categoryTopics.length)];
            
            displayKnowledgeWithAnimation(randomTopic);
            highlightRegion(category);
            addTimelineEntry(randomTopic);
        });
    });
    
    function highlightRegion(category) {
        regionButtons.forEach(button => {
            if (button.dataset.region === category) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
    }
    
    challengeButton.addEventListener('click', () => {
        randomKnowledgeBtn.click();
    });
    
    closeModal.addEventListener('click', () => {
        knowledgeModal.classList.remove('active');
        setTimeout(() => {
            knowledgeModal.classList.add('hidden');
        }, 300);
    });
    
    // Close modal when clicking outside the content
    knowledgeModal.addEventListener('click', event => {
        if (event.target === knowledgeModal) {
            closeModal.click();
        }
    });
    
    // Initialize with a random topic after globe loads
    window.addEventListener('globeLoaded', () => {
        showNotification("Interactive globe loaded successfully");
        setTimeout(() => {
            // Add hotspots to the globe
            addHotspotsToGlobe();
        }, 1000);
    });
    
    // 添加globe加载失败事件处理
    window.addEventListener('globeFailed', () => {
        showNotification("Unable to load 3D globe. Using simplified interface.");
    });
    
    // 页面加载完成后添加提示
    setTimeout(addDailyTips, 1500);
});
