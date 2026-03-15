import * as readline from 'readline';


type CarCondition = 'New' | 'Used';

interface Car {
    id: number;
    manufacturer: string;
    model: string;
    year: number;
    condition: CarCondition;
    price: number;
}

class CarCatalog {
    private cars: Car[] = [];
    private nextId: number = 1;

    addCar(carData: Omit<Car, 'id'>): void {
        const newCar: Car = { ...carData, id: this.nextId++ };
        this.cars.push(newCar);
        console.log(`Машина добавлена. ID: ${newCar.id}`);
    }

    getAllCars(): Car[] {
        return this.cars;
    }

    getCarById(id: number): Car | undefined {
        return this.cars.find(c => c.id === id);
    }

    updateCar(id: number, updates: Partial<Omit<Car, 'id'>>): boolean {
        const index = this.cars.findIndex(c => c.id === id);
        if (index === -1) {
            console.log('Машина не найдена.');
            return false;
        }
        this.cars[index] = { ...this.cars[index], ...updates };
        console.log('Данные обновлены.');
        return true;
    }

    deleteCar(id: number): boolean {
        const initialLength = this.cars.length;
        this.cars = this.cars.filter(c => c.id !== id);
        if (this.cars.length < initialLength) {
            console.log('Машина удалена.');
            return true;
        }
        console.log('Машина не найдена.');
        return false;
    }
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const question = (query: string): Promise<string> => {
    return new Promise(resolve => rl.question(query, resolve));
};


async function main() {
    const catalog = new CarCatalog();

    while (true) {
        console.clear();
        console.log('=== Управление автопарком ===');
        console.log('1. Список машин');
        console.log('2. Добавить машину');
        console.log('3. Изменить машину');
        console.log('4. Удалить машину');
        console.log('5. Выход');

        const choice = await question('\nВыберите пункт (1-5): ');

        switch (choice) {
            case '1':
                const list = catalog.getAllCars();
                if (list.length === 0) {
                    console.log('Список пуст.');
                } else {
                    list.forEach(c => 
                        console.log(`ID:${c.id} | ${c.manufacturer} ${c.model} (${c.year}) | ${c.condition} | $${c.price}`)
                    );
                }
                await question('\nНажмите Enter...');
                break;

            case '2':
                const manuf = await question('Производитель: ');
                const model = await question('Модель: ');
                const yearStr = await question('Год выпуска: ');
                const condStr = await question('Состояние (New/Used): ');
                const priceStr = await question('Цена: ');

                catalog.addCar({
                    manufacturer: manuf,
                    model: model,
                    year: parseInt(yearStr),
                    condition: condStr.toLowerCase() === 'new' ? 'New' : 'Used',
                    price: parseFloat(priceStr)
                });
                await question('\nНажмите Enter...');
                break;

            case '3':
                const upId = await question('ID машины для изменения: ');
                const car = catalog.getCarById(parseInt(upId));
                
                if (!car) {
                    console.log('Не найдено.');
                    await question('\nНажмите Enter...');
                    break;
                }

                console.log(`Текущая: ${car.manufacturer} ${car.model}`);
                const newModelInput = await question('Новая модель (Enter - пропуск): ');
                const newPriceInput = await question('Новая цена (Enter - пропуск): ');

                const updates: Partial<Car> = {};
                if (newModelInput.trim()) updates.model = newModelInput;
                if (newPriceInput.trim()) updates.price = parseFloat(newPriceInput);

                catalog.updateCar(parseInt(upId), updates);
                await question('\nНажмите Enter...');
                break;

            case '4':
                const delId = await question('ID машины для удаления: ');
                catalog.deleteCar(parseInt(delId));
                await question('\nНажмите Enter...');
                break;

            case '5':
                rl.close();
                process.exit(0);

            default:
                console.log('Неверный ввод.');
                await question('\nНажмите Enter...');
        }
    }
}

main();