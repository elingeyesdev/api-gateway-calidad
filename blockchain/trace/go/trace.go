package main

import (
    "encoding/json"
    "fmt"

    "github.com/hyperledger/fabric-contract-api-go/contractapi"
)

type SmartContract struct {
    contractapi.Contract
}

// =========================
//     MODELOS
// =========================

type Product struct {
    ID        string  `json:"id"`
    Name      string  `json:"name"`
    Owner     string  `json:"owner"`
    Timestamp string  `json:"timestamp"`
    Events    []Event `json:"events"`
}

type Event struct {
    Stage     string `json:"stage"`
    Location  string `json:"location"`
    Timestamp string `json:"timestamp"`
}

// =========================
//   🔵 INIT PARA FABRIC 2.x
// =========================
// Necesario para que Minifabric pueda ejecutar INIT.
// Si NO está, tu chaincode falla ANTES de cualquier invoke.
func (s *SmartContract) InitLedger(ctx contractapi.TransactionContextInterface) error {
    return nil // No hacemos nada, solo permitir la inicialización
}

// =========================
//   🔵 REGISTRO DE PRODUCTO
// =========================
func (s *SmartContract) RegisterProduct(ctx contractapi.TransactionContextInterface,
    id string, name string, owner string, timestamp string) error {

    exists, err := s.ProductExists(ctx, id)
    if err != nil {
        return err
    }
    if exists {
        return fmt.Errorf("el producto %s ya existe", id)
    }

    product := Product{
        ID:        id,
        Name:      name,
        Owner:     owner,
        Timestamp: timestamp,
        Events:    []Event{},
    }

    productJSON, err := json.Marshal(product)
    if err != nil {
        return err
    }

    return ctx.GetStub().PutState(id, productJSON)
}

// =========================
//   🔵 AGREGAR EVENTO
// =========================
func (s *SmartContract) AddEvent(ctx contractapi.TransactionContextInterface,
    id string, stage string, location string, timestamp string) error {

    productJSON, err := ctx.GetStub().GetState(id)
    if err != nil {
        return err
    }
    if productJSON == nil {
        return fmt.Errorf("el producto %s no existe", id)
    }

    var product Product
    if err := json.Unmarshal(productJSON, &product); err != nil {
        return err
    }

    product.Events = append(product.Events, Event{
        Stage:     stage,
        Location:  location,
        Timestamp: timestamp,
    })

    updatedJSON, err := json.Marshal(product)
    if err != nil {
        return err
    }

    return ctx.GetStub().PutState(id, updatedJSON)
}

// =========================
//   🔵 CONSULTAR PRODUCTO
// =========================
func (s *SmartContract) GetProduct(ctx contractapi.TransactionContextInterface, id string) (*Product, error) {
    productJSON, err := ctx.GetStub().GetState(id)
    if err != nil {
        return nil, err
    }
    if productJSON == nil {
        return nil, fmt.Errorf("el producto %s no existe", id)
    }

    var product Product
    if err := json.Unmarshal(productJSON, &product); err != nil {
        return nil, err
    }

    return &product, nil
}

// =========================
//   🔵 EXISTE PRODUCTO
// =========================
func (s *SmartContract) ProductExists(ctx contractapi.TransactionContextInterface, id string) (bool, error) {
    productJSON, err := ctx.GetStub().GetState(id)
    if err != nil {
        return false, err
    }
    return productJSON != nil, nil
}

// =========================
//   🔵 MAIN
// =========================
func main() {
    chaincode, err := contractapi.NewChaincode(&SmartContract{})
    if err != nil {
        panic(err.Error())
    }

    if err := chaincode.Start(); err != nil {
        panic(err.Error())
    }
}
