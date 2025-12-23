// Создать класс Transformer со свойствами name и health (по умолчанию имеет значение 100) и методом attack()
// Создать класс Autobot, который наследуется от класса Transformer.
// Имеет свойство weapon, т.к. автоботы сражаются с использованием оружия.
// Конструктор класса принимает 2 параметра: имя и оружие (экземпляр класса Weapon).
// Метод attack возвращает результат использования оружия weapon.fight().
// Создать класс Deceptikon который наследуется от класса Transformer.
// Десептиконы не пользуются оружием, поэтому у них нет свойства weapon. Зато  они могут иметь разное количество здоровья.
// Конструктор класса принимает 2 параметра: имя и количество здоровья health.
// Метод attack возвращает характеристики стандартного вооружения: { damage: 5, speed: 1000 }.
// Создать класс оружия Weapon, на вход принимает 2 параметра: damage - урон и speed - скорость атаки. Имеет 1 метод fight, который возвращает характеристики оружия в виде { damage: 5, speed: 1000 }.
// Создать 1 автобота с именем OptimusPrime с оружием, имеющим характеристики { damage: 100, speed: 1000 }.
// Создать 1 десептикона с именем Megatron и показателем здоровья 10000.
// Посмотреть что происходит при вызове метода atack() у траснформеров разного типа, посмотреть сигнатуры классов.
// Сколько нужно автоботов чтобы победить Мегатрона если параметр speed в оружии это количество миллисекунд до следующего удара?
// Реализовать симуляцию боя.
// Реализовать визуализацию системы реального времени.

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}//Добавила функцию для задержки, чтобы все было видно

class Transformer {
    constructor(name, health = 100){
        this.name = name;
        this.health = health;
    }

    attack() {
        
    }

    hit(fight){
        this.health -= fight.damage;
        if (this.health < 0) this.health = 0;
    }
}

class Weapon {
    constructor(damage, speed){
        this.damage = damage;
        this.speed = speed;
    }

    fight(){
        return {
            damage: this.damage,
            speed: this.speed
        }
    }
}

class Autobot extends Transformer {
    constructor(name, weapon) {
        super(name);
        this.weapon = weapon;
    }

    attack() {
        return this.weapon.fight();
    }
}

class Decepticon extends Transformer {
    constructor(name, health = 10000){
        super(name, health);
    }

    attack() {
        return {damage: 5, speed: 1000};
    }
}

class Render {
    constructor() {
        this.side1 = document.getElementById('side1');
        this.side2 = document.getElementById('side2');
        this.logContainer = document.getElementById('battle-log');
    }

    updateStatus(allEntities) {
        const half = Math.ceil(allEntities.length / 2);
        const side1Entities = allEntities.slice(0, half);
        const side2Entities = allEntities.slice(half);
        this._updateSide(this.side1, side1Entities);
        this._updateSide(this.side2, side2Entities);
    }

    _updateSide(sideElement, entities) {
        Array.from(sideElement.children).forEach((botDiv, index) => {
            if (entities[index]) {
                const span = botDiv.querySelector('span');
                span.innerText = `${entities[index].health} hp`;
            }
        });
    }

    updateLog(logMessages) {
        this.logContainer.innerHTML = logMessages.join('<br>');
        this.logContainer.scrollTop = this.logContainer.scrollHeight;
    }
}

class Arena {
    constructor(side1, side2) {
        this.side1 = side1; 
        this.side2 = side2; 
        this.render = new Render();
    }

    async start() {
        let logMessages = [];
        let allAutobots = [...this.side1];
        let allDecepticons = [...this.side2];

        let time = 0;

        while (allAutobots.some(auto => auto.health > 0) && allDecepticons.some(en => en.health > 0)) {
            const logsThisRound = [];

            // Тут атака автоботов - они слева
            for (let auto of allAutobots) {
                if (auto.health <= 0) continue;
                const target = allDecepticons.find(e => e.health > 0);
                if (!target) break;

                const attackInfo = auto.attack();
                target.hit(attackInfo);
                time += attackInfo.speed;

                logsThisRound.push(`${auto.name} атакует ${target.name} - здоровье врага: ${target.health}`);
                if (target.health <= 0) {
                    logsThisRound.push(`${target.name} уничтожен!`);
                }

                // Задержка между атаками автоботов, чтобы было все видно опять же
                await sleep(200);
            }

            // Атака десептиконов - он один справа
            for (let en of allDecepticons) {
                if (en.health <= 0) continue;
                const target = allAutobots.find(e => e.health > 0);
                if (!target) break;

                const attackInfo = en.attack();
                target.hit(attackInfo);
                time += attackInfo.speed;

                logsThisRound.push(`${en.name} атакует ${target.name} - здоровье: ${target.health}`);
                if (target.health <= 0) {
                    logsThisRound.push(`${target.name} уничтожен!`);
                }

                // тоже задержка между атаками
                await sleep(200);
            }

            // Обновление интерфейса внизу
            await sleep(300); 
            this.render.updateStatus([...allAutobots, ...allDecepticons]);
            this.render.updateLog(logMessages.concat(logsThisRound));
            logMessages = [...logMessages]; 

            
            await sleep(300);
        }

        // Итог боя
        if (allAutobots.every(e => e.health <= 0)) {
            logMessages.push(`Десептиконы победили за ${time} миллисекунд!`);
        } else {
            logMessages.push(`Автоботы победили за ${time} миллисекунд!`);
        }
        this.render.updateLog(logMessages);
    }
}


const autobots = [
    new Autobot('Optimus Prime', new Weapon(100, 1000)),
    new Autobot('Bot1', new Weapon(100, 900)),
    new Autobot('Bot2', new Weapon(100, 800)),
    new Autobot('Bot3', new Weapon(100, 700))
];

const decepticons = [
    new Decepticon('Megatron', 10000)
];

const arena = new Arena(autobots, decepticons);
arena.start();

//Вроде бы все нормально работает, но я не могу понять, почему у десептикона (справа) после первой же атаки здоровье под картинкой сбрасываеся до 100, хотя внизу страницы все правильно считается