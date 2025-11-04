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
        this.isErrorState = false;
        this.previousOperandTextElement.textContent = ''; // Clear previous display fully
        this.currentOperandTextElement.textContent = '0'; // Reset current display
        this.currentOperandTextElement.parentElement.classList.remove('error'); // Remove error class
        this.currentOperandTextElement.parentElement.classList.add('clear-animation'); // Add clear animation
        setTimeout(() => {
            this.currentOperandTextElement.parentElement.classList.remove('clear-animation');
        }, 300); // Duration of clear animation
    }

    delete() {
        if (this.isErrorState) {
            this.clear(); // If in error state, delete acts as clear
            return;
        }
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if (this.currentOperand === '') {
            this.currentOperand = '0';
        }
    }

    appendNumber(number) {
        if (this.isErrorState) {
            this.clear(); // Start fresh after an error
        }
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') { // Replace initial '0' unless it's a decimal
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.isErrorState) {
            this.currentOperandTextElement.parentElement.classList.remove('error');
            this.currentOperand = '0'; // Clear error but keep previous chain if applicable
            this.isErrorState = false;
        }

        if (this.currentOperand === '' && this.previousOperand === '') return; // No numbers to operate on
        if (this.currentOperand === '') { // If only previous operand exists, change operation
            this.operation = operation;
            this.updateDisplay();
            return;
        }

        if (this.previousOperand !== '') {
            this.compute(); // Compute previous operation before setting a new one
            if (this.isErrorState) return; // Stop if compute resulted in error
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = ''; // Clear current operand for next input
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (this.operation === '^') { // Special handling for power
             if (isNaN(prev) || isNaN(current)) return; // Don't compute if input is invalid
             computation = Math.pow(prev, current);
        } else { // Standard operations
            if (isNaN(prev) || isNaN(current)) return;

            switch (this.operation) {
                case '+':
                    computation = prev + current;
                    break;
                case '-':
                    computation = prev - current;
                    break;
                case '*':
                    computation = prev * current;
                    break;
                case '÷':
                    if (current === 0) {
                        this.triggerError('Error! ÷0 🤯');
                        return;
                    }
                    computation = prev / current;
                    break;
                default:
                    return; // No valid operation
            }
        }
        this.currentOperand = computation;
        this.operation = undefined;
        this.previousOperand = '';
    }

    // Scientific Functions
    scientific(func) {
        if (this.isErrorState) {
            this.clear(); // Clear error state on new scientific operation
            return;
        }
        if (this.currentOperand === '') return;

        const current = parseFloat(this.currentOperand);
        let result;
        const degreesToRadians = (deg) => deg * (Math.PI / 180);

        try {
            switch (func) {
                case 'sin':
                    result = Math.sin(degreesToRadians(current));
                    break;
                case 'cos':
                    result = Math.cos(degreesToRadians(current));
                    break;
                case 'tan':
                    // Tan(90) or Tan(270) is undefined
                    if (Math.abs(current % 180) === 90) {
                         this.triggerError('Undefined! 📐');
                         return;
                    }
                    result = Math.tan(degreesToRadians(current));
                    break;
                case 'log': // Base 10 log
                    if (current <= 0) {
                        this.triggerError('Log Error! 📈');
                        return;
                    }
                    result = Math.log10(current);
                    break;
                case 'ln': // Natural log
                    if (current <= 0) {
                        this.triggerError('Ln Error! 📉');
                        return;
                    }
                    result = Math.log(current);
                    break;
                case 'sqrt':
                    if (current < 0) {
                        this.triggerError('i Error! √-1'); // Imaginary number error
                        return;
                    }
                    result = Math.sqrt(current);
                    break;
                case 'pi':
                    result = Math.PI;
                    break;
                case 'e':
                    result = Math.E;
                    break;
                case 'factorial':
                    if (current < 0 || !Number.isInteger(current)) {
                        this.triggerError('Fact Error! 🚫');
                        return;
                    }
                    let fact = 1;
                    for (let i = current; i > 0; i--) {
                        fact *= i;
                    }
                    result = fact;
                    break;
                case 'plusminus': // Change sign
                    result = -current;
                    break;
                default:
                    return;
            }
            this.currentOperand = result;
            this.previousOperand = ''; // Clear previous operation as scientific functions apply immediately
            this.operation = undefined;
        } catch (error) {
            this.triggerError('Calc Error! ⁉️');
        }
    }

    triggerError(message) {
        this.currentOperandTextElement.parentElement.classList.add('error');
        this.currentOperand = message;
        this.isErrorState = true;
        this.previousOperand = '';
        this.operation = undefined;
    }

    getDisplayNumber(number) {
        if (this.isErrorState) return number; // Display error message directly
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            // Limit integer part length for display, prevent huge numbers from breaking layout
            if (stringNumber.length > 15) { // Arbitrary limit, adjust as needed
                return parseFloat(number).toPrecision(10); // Use scientific notation for very large numbers
            }
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }


    updateDisplay() {
        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        if (this.operation != null) {
            this.previousOperandTextElement.innerText = `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }
    }
}

// Get DOM elements
const numberButtons = document.querySelectorAll('[data-number]');
const operatorButtons = document.querySelectorAll('[data-operator]');
const scientificButtons = document.querySelectorAll('[data-scientific]'); // New selector for scientific buttons
const equalsButton = document.querySelector('[data-equals]');
const deleteButton = document.querySelector('[data-delete]');
const clearButton = document.querySelector('[data-clear]');
const decimalButton = document.querySelector('[data-decimal]');
const previousOperandTextElement = document.querySelector('[data-previous-operand]');
const currentOperandTextElement = document.querySelector('[data-current-operand]');

// Instantiate Calculator
const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

// Add Event Listeners for Buttons
numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.innerText);
        calculator.updateDisplay();
    });
});

operatorButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.value); // Use button.value for operator symbol
        calculator.updateDisplay();
    });
});

scientificButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.scientific(button.dataset.scientific);
        calculator.updateDisplay();
    });
});


equalsButton.addEventListener('click', button => {
    calculator.compute();
    calculator.updateDisplay();
});

clearButton.addEventListener('click', button => {
    calculator.clear();
    calculator.updateDisplay();
});

deleteButton.addEventListener('click', button => {
    calculator.delete();
    calculator.updateDisplay();
});

decimalButton.addEventListener('click', button => {
    calculator.appendNumber(button.innerText); // Append the '.'
    calculator.updateDisplay();
});

// Add Keyboard Support
document.addEventListener('keydown', (e) => {
    const key = e.key;

    if ((key >= '0' && key <= '9')) {
        calculator.appendNumber(key);
    } else if (key === '.') {
        calculator.appendNumber(key);
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        calculator.chooseOperation(key === '/' ? '÷' : key); // Convert '/' to '÷' for display
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault(); // Prevent default 'Enter' behavior (e.g., submitting a form)
        calculator.compute();
    } else if (key === 'Backspace') {
        calculator.delete();
    } else if (key === 'Escape') { // Escape key for clear
        calculator.clear();
    } else if (key === 's') { // Sin
        calculator.scientific('sin');
    } else if (key === 'c') { // Cos
        calculator.scientific('cos');
    } else if (key === 't') { // Tan
        calculator.scientific('tan');
    } else if (key === 'l') { // Log (base 10)
        calculator.scientific('log');
    } else if (key === 'n') { // Ln (natural log)
        calculator.scientific('ln');
    } else if (key === 'r') { // Sqrt
        calculator.scientific('sqrt');
    } else if (key === '^') { // Power
        calculator.chooseOperation('^');
    } else if (key === 'p') { // Pi
        calculator.scientific('pi');
    } else if (key === 'e') { // Euler's number
        calculator.scientific('e');
    } else if (key === '!') { // Factorial (needs special handling in JS)
        calculator.scientific('factorial');
    }

    calculator.updateDisplay();
});

// Initial display update
calculator.updateDisplay();