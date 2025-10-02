/*    此处代码已弃用 因为代码中手动将英文内容替换为了中文翻译内容
// 本地化
mdui.loadLocale(locale => import(`https://unpkg.com/mdui@2.1.3/locales/${locale}.js`))
mdui.setLocale('zh-cn').then(() => {})
.catch(err => { console.error('无法设置语言：' + err); alert('注意：语言设置失败 请查看控制台输出') })
*/

mdui.setColorScheme('#44FF00')

const $ = mdui.$

var ppts = []
var step = 0
var substep = false
var aboutMode = false

const en = $('#english')
const cn = $('#chinese')

const about = [
    ['开发者','MrZhang365 <MrZhang365@outlook.com>', 'sync'],
    ['引用代码', '本项目的前端使用了MDUI库（https://www.mdui.org/zh-cn/）', 'sync'],
    ['当前版本', '1.2.0', 'sync'],
    // ['参赛人', '***中 高二*班 张**（MrZhang365）', 'sync'],    // 隐去个人信息
    // ['指导教师', '***中 刘**', 'sync'],
    // ['奠基人', '张** 李**（教师） 李**（教师）', 'sync'],
    ['附加信息', '本项目已参与全国师生信息素养提升实践活动，截至目前（2025-10-02）已获得区级优秀奖', 'sync'],
    ['许可声明', '您必须注明原作者信息，且不得参与任何比赛，不得用于盈利。详情参见许可证', 'sync']
]

function loadFromURL(url) {
    return new Promise((res, rej) => {
        fetch(url).then(result => {
            if (result.status !== 200) return rej(`HTTP状态码 ${result.status}`)
            result.json().then(o => res(o))
            .catch(err => rej(`无法解析JSON：${err}`))
        })
        .catch(err => rej(new Error(`无法GET URL：${err}`)))
    })
}

function parseAndShow(page, getConfig = false) {
    let config = {
        sync: false
    }

    if (page[2]) {
        let flags = page[2].split(' ')
        if (flags.includes('sync')) config.sync = true
    }

    if (getConfig) return config

    $$(en, page[0])
    if (config.sync) {
        substep = true
        $$(cn, page[1])
    } else if (!substep) {
        $$(cn, '')
    } else if (substep) {
        $$(cn, page[1])
    }

    updateDispatcher()
}

function $$(el, text) {
    el.text(text)
}

function play() {
    step = 0
    substep = false
    aboutMode = false

    parseAndShow(ppts[0])
}

async function askForUrl() {
    let url = await mdui.prompt({
        headline: '请输入放映文件的URL',
        description: '请确保文件已经上传到了一个HTTP服务器'
    })
    if (!url) return
    loadFromURL(url).then(o => {
        ppts = o
        play()
    })
    .catch(err => mdui.alert({
        headline: '离离原BUG 一岁一Error',
        description: `加载出错：\n` + err,
        confirmText: '关闭',
    }))
}

function askForFile() {
    $('#file-select')[0].click()
}

function getSize(el) {
    let css = el.css('font-size')
    return Number.parseInt(css.slice(0, -2))
}

function getMaxIndex(arr) {
    let index = 0
    
    for (let i = 0; i < arr.length; i++) {
        if (arr[i][0].length > arr[index][0].length) index = i
    }

    return index
}

function getMinIndex(arr) {
    let index = 0
    
    for (let i = 0; i < arr.length; i++) {
        if (arr[i][0].length < arr[index][0].length) index = i
    }

    return index
}

function getAvaibleWords() {
    let words = ppts.slice(step + 1)
    return words.filter(w => !parseAndShow(w, true).sync)
}

function updateDispatcher() {
    $('#progress').attr('max', ppts.length)
    $('#progress').val(step + 1)

    $('#progress-text').text(`${step + 1} / ${ppts.length}`)

    if (aboutMode) return

    let words = getAvaibleWords()
    let wordLen = $('#word-len')
    wordLen.attr('min', words[getMinIndex(words)][0].length)
    wordLen.attr('max', words[getMaxIndex(words)][0].length)
    if (ppts[step + 1]) wordLen.val(ppts[step + 1][0].length)
}

$('#load').on('click', () => {
    mdui.dialog({
        headline: '加载放映文件',
        description: '请选择加载方式',
        stackedActions: true,
        actions: [
            {
                text: '从URL加载',
                onClick: () => askForUrl(),
            },
            {
                text: '从本地加载',
                onClick: () => askForFile(),
            },
            { text: '取消' }
        ]
    })
})

$('#size-btn').on('click', () => $('#size').attr('open', true))
$('#dispatcher-btn').on('click', () => $('#dispatcher').attr('open', true))
$('#english-size')[0].labelFormatter = value => `${value} px`
$('#english-size').val(getSize(en))
$('#chinese-size')[0].labelFormatter = value => `${value} px`
$('#chinese-size').val(getSize(cn))

$('#english-size').on('change', () => en.css('font-size', `${$('#english-size').val()}px`))
$('#chinese-size').on('change', () => cn.css('font-size', `${$('#chinese-size').val()}px`))

$('#word-len')[0].labelFormatter = value => `${value} 个字母`

$('#file-select').on('change', e => {
    let el = e.target
    if (!el.files.length) return

    let file = el.files[0]
    let reader = new FileReader()

    reader.onload = ee => {
        let data = ee.target.result
        let parsed = {}

        try {
            parsed = JSON.parse(data)
        } catch(err) {
            return mdui.alert({
                headline: '离离原BUG 一岁一Error',
                description: `无法解析JSON：${err}`,
                confirmText: '关闭',
            })
        }

        ppts = parsed
        play()
    }
    reader.readAsText(file)
})

$('#next').on('click', () => {
    if (ppts.length === 0) return mdui.alert({
        headline: '你干嘛~ 哈哈哎哟~',
        description: '尚未开始放映 请先加载一个文件',
        confirmText: '确定',
    })
    if (substep) step ++

    if (step >= ppts.length) {
        $$(en, '放映结束')
        $$(cn, '好样的 所有内容已经放映完毕')
        step = ppts.length - 1
        return
    } else { substep = !substep }

    parseAndShow(ppts[step])
})

$('#back').on('click', () => {
    step --
    substep = false

    if (step < 0) {
        step = 0
        return mdui.alert({
            headline: '你莫着急嘛',
            description: '当前已经在放映第一页了',
            confirmText: '关闭',
        })
    }

    parseAndShow(ppts[step])
})

$('#sort').on('click', () => {
    $('#dispatcher').attr('open', false)
    if (aboutMode) return mdui.snackbar({
        message: '当前状态下不允许执行调度作业',
        action: '用户明白',
        placement: 'bottom-start',
        onActionClick: () => true
    })
    if (!ppts[step + 1]) {
        return mdui.snackbar({
            message: '放映即将结束 无法进行调度',
            action: '用户明白',    // hcm秒懂
            placement: 'bottom-start',
            onActionClick: () => true
        })
    }

    const getIndexBy = (mode, len) => {
        let words = getAvaibleWords()
        let func = () => true

        switch (mode) {
            case 'min': {
                func = w => w[0].length >= len
                break
            }
            
            case 'max': {
                func = w => w[0].length <= len
                break
            }

            default: throw new Error('参数无效')
        }

        for (let i = 0; i < words.length; i++) {
            if (func(words[i])) return i
        }

        return 0
    }

    const mode = $('#diff-mode').val()
    const len = $('#word-len').val()
    
    const targetIndex = getIndexBy(mode, len)
    const nextWord = Array.from(ppts[step + 1])

    // 换算公式：targetIndex = step + i + 1
    ppts[step + 1] = Array.from(ppts[step + targetIndex + 1])    // 不是冗余 而是防止按地址传递参数
    ppts[step + targetIndex + 1] = nextWord    // 互换位置

    mdui.snackbar({
        message: '调度作业好了',    // 火车迷秒懂 x 2
        action: '用户明白',
        placement: 'bottom-start',
        onActionClick: () => true
    })
})

$('#about').on('click', () => {
    mdui.confirm({
        headline: '三思而后行',
        description: '该操作将中断放映 是否继续？',
        confirmText: '是',
        cancelText: '否',
    }).then(() => {
        aboutMode = true
        ppts = about
        play()
    })
    .catch(() => {})
})
