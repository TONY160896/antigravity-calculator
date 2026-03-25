class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
    }

    delete() {
        if (this.currentOperand === '0') return;
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
        }
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '' && operation !== '%') return;
        
        if (operation === '%') {
            const val = parseFloat(this.currentOperand);
            if (!isNaN(val)) {
                this.currentOperand = (val / 100).toString();
                this.updateDisplay();
            }
            return;
        }

        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;
        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    computation = "Error";
                } else {
                    computation = prev / current;
                }
                break;
            default:
                return;
        }
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
    }

    getDisplayNumber(number) {
        if (number === 'Error') return number;
        
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        const text = this.getDisplayNumber(this.currentOperand);
        this.currentOperandTextElement.innerText = text;
        
        // Dynamically scale text to fit the display
        const len = text.length;
        let fontSize = 2.5; // rem
        if (len > 9) {
            fontSize = 2.5 * (9 / len);
            if (fontSize < 1) fontSize = 1;
        }
        this.currentOperandTextElement.style.fontSize = fontSize + 'rem';

        if (this.operation != null) {
            this.previousOperandTextElement.innerHTML = `${this.getDisplayNumber(this.previousOperand)} <span class="operator-symbol">${this.operation}</span>`;
        } else {
            this.previousOperandTextElement.innerHTML = '';
        }
    }
}

const previousOperandTextElement = document.getElementById('previous-operand');
const currentOperandTextElement = document.getElementById('current-operand');
const buttons = document.querySelectorAll('.btn');

const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

buttons.forEach(button => {
    button.addEventListener('click', () => {
        const action = button.dataset.action;
        const value = button.dataset.value;

        // Button press effect and delayed update for better haptics
        setTimeout(() => {
            if (action === 'number') {
                calculator.appendNumber(value);
            } else if (action === 'operator') {
                calculator.chooseOperation(value);
            } else if (action === 'clear') {
                calculator.clear();
            } else if (action === 'delete') {
                calculator.delete();
            } else if (action === 'calculate') {
                calculator.compute();
            }
            calculator.updateDisplay();
        }, 50);
    });
});

// Initial display update
calculator.updateDisplay();

// Keyboard support
document.addEventListener('keydown', e => {
    if (e.key >= 0 && e.key <= 9) {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
        highlightButton(e.key);
    }
    if (e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
        highlightButton('.');
    }
    if (e.key === '=' || e.key === 'Enter') {
        e.preventDefault();
        calculator.compute();
        calculator.updateDisplay();
        highlightButton('=');
    }
    if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
        highlightButton('DEL');
    }
    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
        highlightButton('AC');
    }
    if (e.key === '+' || e.key === '-') {
        calculator.chooseOperation(e.key);
        calculator.updateDisplay();
        highlightButton(e.key);
    }
    if (e.key === '*') {
        calculator.chooseOperation('×');
        calculator.updateDisplay();
        highlightButton('×');
    }
    if (e.key === '/') {
        e.preventDefault();
        calculator.chooseOperation('÷');
        calculator.updateDisplay();
        highlightButton('÷');
    }
    if (e.key === '%') {
        calculator.chooseOperation('%');
        calculator.updateDisplay();
        highlightButton('%');
    }
});

function highlightButton(key) {
    const btn = Array.from(buttons).find(b => {
        if (b.dataset.action === 'calculate' && key === '=') return true;
        if (b.dataset.action === 'delete' && key === 'DEL') return true;
        if (b.dataset.action === 'clear' && key === 'AC') return true;
        return b.dataset.value === key;
    });
    
    if (btn) {
        btn.classList.add('active');
        btn.style.transform = 'translateY(2px)';
        btn.style.boxShadow = '0 2px 5px rgba(0, 0, 0, 0.1), inset 0 -1px 0 rgba(0, 0, 0, 0.05)';
        
        setTimeout(() => {
            btn.classList.remove('active');
            btn.style.transform = '';
            btn.style.boxShadow = '';
        }, 150);
    }
}
