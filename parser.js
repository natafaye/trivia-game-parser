import fs from "fs"
import Papa from "papaparse"

const RANDOMIZE = "randomize"
const AGGREGATE = "aggregate"
const TOP = "top"
const AVERAGE = "average"
const GRAPH = "graph"

const FILE_TO_PARSE = "data/something.csv"
const QUESTION = 21
const METHOD = GRAPH

const file = fs.createReadStream(FILE_TO_PARSE)

Papa.parse(file, {
    complete: parseResults
})

function parseResults(results) {
    const array = results.data

    const answers = array.slice(1).map(person => person[QUESTION])

    console.log(results.data[0][QUESTION])

    if (METHOD === RANDOMIZE) {
        shuffle(answers)
        console.log(answers)
    } else if (METHOD === TOP) {
        const numbers = answers.map(n => Number(n)).sort((a, b) => b - a).filter(n => !isNaN(n))
        const top = numbers.slice(0, 2)
        const bottom = numbers.slice(-2)
        top.push(...numbers.slice(2).filter(n => top.includes(n)))
        bottom.push(...numbers.slice(0, -2).filter(n => bottom.includes(n)))
        const notNumbers = answers.filter(n => isNaN(Number(n)))
        console.log("Top", top.length)
        console.log("Bottom", bottom.length)
        console.log("Not Numbers", notNumbers.length)
    } else if (METHOD === AGGREGATE) {
        const aggregate = answers.reduce((aggregates, answer) => {
            const match = aggregates.find(a => a.answer.trim() === answer.trim())
            if (match) {
                match.count++
            } else {
                aggregates.push({
                    answer,
                    count: 1
                })
            }
            return aggregates
        }, []).sort((a, b) => b.count - a.count)
        const topAnswers = aggregate.slice(0, 3).filter(a => a.count !== 1)
        topAnswers.push(...aggregate
            .slice(3)
            .filter(a => topAnswers.some(t => t.count === a.count))
        )
        console.log("Top Answers: ", topAnswers.length)
        //console.log("Total Number of Answers: ", aggregate.length)
    } else if (METHOD === AVERAGE) {
        const numbers = answers.map(n => Number(n))
        console.log("Average: ", numbers.filter(n =>
            !isNaN(n)).reduce((sum, n) => sum + n) /
            numbers.filter(n => !isNaN(n)).length
        )
    } else if (METHOD === GRAPH) {
        const allData = array.slice(1)
        shuffle(allData)
        const people = allData.map(p => p[1])
        const shuffledAnswers = allData.map(person => person[QUESTION])
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        const obscuredAnswers = shuffledAnswers.map(a => alphabet[people.indexOf(a.trim())])
        for(let i = 0; i < people.length; i++) {
            console.log(`${alphabet[i]} => ${obscuredAnswers[i] ?? shuffledAnswers[i]}`)
        }
    }
}

function shuffle(array) {
    let currentIndex = array.length;

    // While there remain elements to shuffle...
    while (currentIndex != 0) {

        // Pick a remaining element...
        let randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;

        // And swap it with the current element.
        [array[currentIndex], array[randomIndex]] = [
            array[randomIndex], array[currentIndex]];
    }
}